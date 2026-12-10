import java.awt.*;
import java.awt.geom.Path2D;
import java.awt.image.BufferedImage;
import java.awt.image.DataBufferInt;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import javax.swing.JPanel;

final class FieldView extends JPanel {
    private static final Color FLOOR = new Color(0xc7cac8), GRID = new Color(0xb0b4b1),
        TAPE = new Color(0xedd064), TRACE = new Color(0x4b644f), MARKING = new Color(0x4a4b40);
    private static final int MAX_RENDER_SIDE = 400;
    private static final Mesh MESH = Mesh.load();

    private final boolean preview;
    private List<Practice.Frame> frames = List.of(Practice.START);
    private int index;
    private BufferedImage robot;
    private double[] depths;

    FieldView(boolean preview) {
        this.preview = preview;
        setPreferredSize(new Dimension(540, preview ? 235 : 280));
        setBackground(Color.WHITE);
        getAccessibleContext().setAccessibleName(preview ? "Six-wheel practice robot" : "Robot, driven path, and taped stopping zone");
    }

    void showFrame(List<Practice.Frame> frames, int index) {
        this.frames = frames;
        this.index = index;
        repaint();
    }

    @Override protected void paintComponent(Graphics graphics) {
        super.paintComponent(graphics);
        var g = (Graphics2D) graphics.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        int w = getWidth(), h = getHeight();
        if (preview) {
            double scale = Math.min((w - 25) / 1.20, (h - 25) / 1.03);
            drawRobot(g, w * .5, h * .5 + scale * .26, scale, -.27, 0, 0);
        } else {
            Practice.Frame pose = frames.get(index);
            var camera = new Camera(w * .50, h * .56, Math.min(w / 4.65, h / 2.35), Math.max(1.13, pose.x() - .75));
            camera.strip(g, -2, -1.05, 9, 1.05, FLOOR);
            g.setColor(GRID);
            for (double x = -2; x <= 9; x += .5) camera.line(g, x, -1.05, x, 1.05);
            for (double y = -1; y <= 1; y += .5) camera.line(g, -2, y, 9, y);
            for (double x : new double[]{Practice.START_ZONE, Practice.END_ZONE})
                camera.strip(g, x - .023, -.81, x + .023, .81, TAPE);
            for (double y : new double[]{-.81, .81})
                camera.strip(g, Practice.START_ZONE - .02, y - .022, Practice.END_ZONE + .02, y + .022, TAPE);
            camera.strip(g, -.018, -.84, .018, .84, Color.WHITE);
            g.setColor(MARKING);
            g.setFont(new Font(Font.SANS_SERIF, Font.PLAIN, 12));
            for (int x = 0; x <= 7; x++) {
                String label = x == 0 ? "Start" : x + " m";
                g.drawString(label, (float) camera.x(x, -1.18) - g.getFontMetrics().stringWidth(label) / 2f,
                    (float) camera.y(x, -1.18));
            }
            g.setColor(TRACE);
            g.setStroke(new BasicStroke(2));
            for (int n = 1; n <= index; n++) {
                Practice.Frame a = frames.get(n - 1), b = frames.get(n);
                camera.line(g, a.x(), a.y(), b.x(), b.y());
            }
            drawRobot(g, camera.x(pose.x(), pose.y()), camera.y(pose.x(), pose.y()),
                camera.scale, pose.angle(), pose.leftMeters(), pose.rightMeters());
        }
        g.dispose();
    }

    private record Camera(double ox, double oy, double scale, double center) {
        double x(double x, double y) { return ox + scale * (.92 * (x - center) + .39 * y); }
        double y(double x, double y) { return oy + scale * (.21 * (x - center) - .50 * y); }
        void line(Graphics2D g, double x1, double y1, double x2, double y2) {
            g.drawLine((int) x(x1, y1), (int) y(x1, y1), (int) x(x2, y2), (int) y(x2, y2));
        }
        void strip(Graphics2D g, double a, double b, double c, double d, Color fill) {
            var path = new Path2D.Double();
            path.moveTo(x(a, b), y(a, b));
            path.lineTo(x(c, b), y(c, b));
            path.lineTo(x(c, d), y(c, d));
            path.lineTo(x(a, d), y(a, d));
            path.closePath();
            g.setColor(fill);
            g.fill(path);
        }
    }

    private void drawRobot(Graphics2D g, double x, double y, double scale, double angle, double left, double right) {
        if (scale <= 0) return;
        int side = (int) Math.ceil(scale * 2.25);
        // Reuse the image and depth array between frames. Capping their size keeps large windows from slowing playback.
        int pixels = Math.min(side, MAX_RENDER_SIDE);
        if (robot == null || robot.getWidth() != pixels) {
            robot = new BufferedImage(pixels, pixels, BufferedImage.TYPE_INT_ARGB);
            depths = new double[pixels * pixels];
        }
        int[] colors = ((DataBufferInt) robot.getRaster().getDataBuffer()).getData();
        Arrays.fill(colors, 0);
        Arrays.fill(depths, Double.NEGATIVE_INFINITY);
        MESH.draw(colors, depths, pixels, scale * pixels / side, angle, left, right);
        g.drawImage(robot, (int) Math.round(x - side / 2.0), (int) Math.round(y - side / 2.0), side, side, null);
    }

    // The original mesh uses a depth buffer so rails and wheels occlude each other correctly.
    private record Mesh(Triangle[] faces) {
        static Mesh load() {
            try (var input = FieldView.class.getResourceAsStream("/chassis.mesh")) {
                if (input == null) throw new IOException("Missing chassis mesh.");
                try (var reader = new java.io.BufferedReader(new java.io.InputStreamReader(input, java.nio.charset.StandardCharsets.US_ASCII))) {
                    return new Mesh(reader.lines().filter(s -> !s.startsWith("#")).map(Triangle::parse).toArray(Triangle[]::new));
                }
            } catch (IOException error) {
                throw new IllegalStateException("Could not load the robot model.", error);
            }
        }

        void draw(int[] pixels, double[] buffer, int size, double scale, double yaw, double left, double right) {
            double cos = Math.cos(yaw), sin = Math.sin(yaw), center = size / 2.0;
            // Wheel travel stays continuous even when the robot's heading wraps at 180 degrees.
            double radius = DriveSubsystem.WHEEL_RADIUS;
            double leftCos = Math.cos(left / radius), leftSin = Math.sin(left / radius);
            double rightCos = Math.cos(right / radius), rightSin = Math.sin(right / radius);
            double[] u = new double[3], v = new double[3], z = new double[3];
            for (Triangle face : faces) {
                double rollCos = face.side > 0 ? leftCos : rightCos;
                double rollSin = face.side > 0 ? leftSin : rightSin;
                for (int i = 0; i < 3; i++) {
                    double x = face.xyz[3 * i], y = face.xyz[3 * i + 1], height = face.xyz[3 * i + 2];
                    if (face.side != 0) {
                        double dx = x - face.axle, dz = height - radius;
                        x = face.axle + dx * rollCos + dz * rollSin;
                        height = radius - dx * rollSin + dz * rollCos;
                    }
                    double worldX = x * cos - y * sin, worldY = x * sin + y * cos;
                    u[i] = center + scale * (.92 * worldX + .39 * worldY);
                    v[i] = center + scale * (.21 * worldX - .50 * worldY - .84 * height);
                    z[i] = .328 * worldX - .773 * worldY + .542 * height;
                }
                rasterize(pixels, buffer, size, face.color, u, v, z);
            }
        }
    }

    private record Triangle(int color, double axle, int side, double[] xyz) {
        static Triangle parse(String line) {
            String[] parts = line.split(" ");
            double[] xyz = new double[9];
            for (int i = 0; i < xyz.length; i++) xyz[i] = Double.parseDouble(parts[i + 3]);
            return new Triangle(0xff000000 | Integer.parseInt(parts[0], 16),
                Double.parseDouble(parts[1]), Integer.parseInt(parts[2]), xyz);
        }
    }

    private static void rasterize(int[] pixels, double[] buffer, int size, int color, double[] u, double[] v, double[] z) {
        double a = u[1] - u[0], b = u[2] - u[0], c = v[1] - v[0], d = v[2] - v[0];
        double det = a * d - b * c;
        if (Math.abs(det) < .000001) return;
        int x0 = Math.max(0, (int) Math.floor(Math.min(u[0], Math.min(u[1], u[2]))));
        int x1 = Math.min(size - 1, (int) Math.ceil(Math.max(u[0], Math.max(u[1], u[2]))));
        int y0 = Math.max(0, (int) Math.floor(Math.min(v[0], Math.min(v[1], v[2]))));
        int y1 = Math.min(size - 1, (int) Math.ceil(Math.max(v[0], Math.max(v[1], v[2]))));
        double stepP = d / det, stepQ = -c / det;
        for (int y = y0; y <= y1; y++) {
            double dy = y + .5 - v[0], dx = x0 + .5 - u[0];
            double p = (dx * d - dy * b) / det, q = (dy * a - dx * c) / det;
            for (int x = x0, offset = y * size + x0; x <= x1; x++, offset++, p += stepP, q += stepQ) {
                if (p < 0 || q < 0 || p + q > 1) continue;
                // Blend the depths from the three corners so the closest surface is drawn at each pixel.
                double depth = z[0] + p * (z[1] - z[0]) + q * (z[2] - z[0]);
                if (depth > buffer[offset]) {
                    buffer[offset] = depth;
                    pixels[offset] = color;
                }
            }
        }
    }
}
