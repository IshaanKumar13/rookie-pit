import java.awt.*;
import java.net.URI;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutionException;
import javax.swing.*;
import javax.swing.border.EmptyBorder;
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import javax.swing.text.AbstractDocument;
import javax.swing.text.AttributeSet;
import javax.swing.text.BadLocationException;
import javax.swing.text.DocumentFilter;

public final class RookiePit {
    private static final Color INK = new Color(0x292a24), PAPER = Color.WHITE;
    private static final Color LINE = new Color(0xc8cbc7);
    private static final Color GREEN = new Color(0x35543b), ERROR = new Color(0x973f2d);
    private enum Page {
        HOME("Drivetrain exercises", ""),
        MOVE("Make the robot move", "Choose the right motor input in a guided Java example."),
        TURN("Turn the robot in place", "Choose which way each motor should turn."),
        COAST("Choose when to cut power", "Pick a stopping distance and see where the robot coasts."),
        ZONE("Code exercise", "Write the stop condition that parks the robot inside the taped zone."),
        HELP("Java & WPILib help", "");

        final String title, description;
        Page(String title, String description) {
            this.title = title;
            this.description = description;
        }
    }

    private static final List<Page> EXERCISES = List.of(Page.MOVE, Page.TURN, Page.COAST, Page.ZONE);

    // The Java shown in the editor uses the same numbers we send to the simulator.
    private record Choice(String label, String code, Practice.Setup setup) {
        static Choice motors(String label, double left, double right) {
            String code = String.format(Locale.ROOT,
                "public void execute() {%n    drive.tankDrive(%.2f, %.2f);%n}", left, right);
            return new Choice(label, code, new Practice.Setup(left, right, null));
        }

        static Choice cutoff(double meters) {
            return new Choice(String.format(Locale.ROOT, "%.2f m", meters),
                String.format(Locale.ROOT, "return distanceMeters >= %.2f;", meters),
                new Practice.Setup(.40, .40, distance -> distance >= meters));
        }

        @Override public String toString() { return label; }
    }

    private final JFrame frame = new JFrame("Rookie Pit");
    private final JScrollPane scroll = new JScrollPane();
    // Each exercise keeps its own editor and finished run when the user visits another page.
    private final EnumMap<Page, Workbench> exercises = new EnumMap<>(Page.class);
    private Page active = Page.HOME;

    public static void main(String[] args) {
        if (!LessonCompiler.available()) {
            String message = "Rookie Pit needs a Java 25 JDK to compile the code exercises.";
            if (GraphicsEnvironment.isHeadless()) System.err.println(message);
            else JOptionPane.showMessageDialog(null, message, "Rookie Pit", JOptionPane.ERROR_MESSAGE);
            System.exit(1);
        }
        SwingUtilities.invokeLater(() -> new RookiePit().open());
    }

    private void open() {
        for (Page exercise : EXERCISES) exercises.put(exercise, new Workbench(exercise));
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        JPanel header = new JPanel(new BorderLayout());
        header.setBackground(PAPER);
        header.setBorder(BorderFactory.createCompoundBorder(
            BorderFactory.createMatteBorder(0, 0, 1, 0, LINE), new EmptyBorder(8, 22, 8, 22)));
        JButton brand = button("Rookie Pit", () -> show(Page.HOME));
        brand.setIcon(new RobotMark());
        brand.setFont(font(21, Font.BOLD));
        brand.setForeground(INK);
        brand.setContentAreaFilled(false);
        brand.setBorder(new EmptyBorder(3, 3, 3, 3));
        header.add(brand, BorderLayout.WEST);
        frame.add(header, BorderLayout.NORTH);
        scroll.setBorder(null);
        scroll.getViewport().setBackground(PAPER);
        scroll.getVerticalScrollBar().setUnitIncrement(20);
        frame.add(scroll);
        frame.getRootPane().registerKeyboardAction(
            e -> ((JComponent) scroll.getViewport().getView()).requestFocusInWindow(),
            KeyStroke.getKeyStroke("F6"), JComponent.WHEN_IN_FOCUSED_WINDOW);
        show(Page.HOME);
        frame.setMinimumSize(new Dimension(550, 490));
        frame.setSize(1080, 800);
        frame.setLocationRelativeTo(null);
        frame.setVisible(true);
    }

    private void show(Page next) {
        Workbench current = exercises.get(active);
        if (active != next && current != null) current.cancelPending();
        active = next;
        JPanel content = switch (next) {
            case HELP -> help();
            case HOME -> home();
            default -> exercises.get(next).content;
        };
        scroll.setViewportView(content);
        scroll.getViewport().setViewPosition(new Point(0, 0));
        content.requestFocusInWindow();
    }

    private JPanel page(String title) {
        JPanel page = new Content();
        page.setFocusable(true);
        page.add(heading(title, 30));
        return page;
    }

    private JPanel home() {
        JPanel content = page(Page.HOME.title);
        JPanel choices = column();
        choices.add(note("Know Java but new to FIRST Robotics Competition (FRC)? Edit a drive command, run it on the practice robot, and check your change against the encoder."));
        for (Page exercise : EXERCISES) {
            choices.add(row(button(exercise.title, () -> show(exercise))));
            choices.add(note(exercise.description));
        }
        JPanel model = column();
        model.add(new FieldView(true));
        model.add(note("Practice robot. Six-wheel drive with a fixed elevator and roller intake."));
        content.add(columns(choices, model));
        content.add(projectHelp(true));
        return content;
    }

    private JPanel help() {
        JPanel content = page(Page.HELP.title);
        content.add(row(button("← All exercises", () -> show(Page.HOME))));
        content.add(note("In the motor exercises, choose the inputs that set wheel power. In Code exercise, change the distance on the return line to decide when to cut power."));
        content.add(note("Select Run code to test your edit. If Java reports an error, use the line number to find it in the editor."));
        content.add(note("Read the result. Watch the robot, then check the average encoder distance. Opposite wheel movements can cancel out during a turn. The wheels can coast after power cuts."));
        content.add(projectHelp(false));
        return content;
    }

    private JPanel projectHelp(boolean showGuide) {
        JPanel structure = section("Inside a robot project");
        structure.add(note("commands/ defines an action and when it finishes. The exercises show code that belongs in a command."));
        structure.add(note("subsystems/ controls hardware. The drivetrain sets wheel power and reports distance."));
        JPanel links = section("New to Java or WPILib?");
        links.add(note("Java is the language you edit. WPILib models the robot. A wheel encoder measures wheel travel."));
        if (showGuide) links.add(row(button("Java & WPILib help", () -> show(Page.HELP))));
        links.add(row(button("Java language basics", () -> browse("https://dev.java/learn/language/constructs/basics/"))));
        links.add(row(button("WPILib commands and subsystems", () -> browse("https://docs.wpilib.org/en/stable/docs/software/commandbased/what-is-command-based.html"))));
        return columns(structure, links);
    }

    private void browse(String address) {
        try { Desktop.getDesktop().browse(URI.create(address)); }
        catch (Exception error) { JOptionPane.showMessageDialog(frame, address, "Open this address in a browser", JOptionPane.INFORMATION_MESSAGE); }
    }

    private final class Workbench {
        private final Page lesson;
        private final JPanel content;
        private final FieldView field = new FieldView(false);
        private final JComboBox<Choice> choice;
        private final JTextArea body;
        private final JLabel encoder = heading("0.00 m", 17), time = heading("0.00 s", 17);
        private final JLabel status = heading("", 16);
        private final JTextArea detail = note("");
        private final JPanel feedback = column(), reflection = column();
        private final JButton run = button("Run code", this::start);
        private final JButton editAgain = button("Back to editor", () -> input().requestFocusInWindow());
        private SwingWorker<Practice.Run, Void> worker;
        private Timer timer;

        Workbench(Page lesson) {
            this.lesson = lesson;
            content = page(lesson.title);
            content.add(row(button("← All exercises", () -> show(Page.HOME))));
            content.add(note(switch (lesson) {
                case MOVE -> "The left motor is set to 0.40. Choose a right motor input that drives the robot straight, then run the command.";
                case TURN -> "Choose the motor inputs that turn the robot clockwise without moving its center off the start line.";
                case COAST -> "Choose the encoder reading that should cut power so the robot coasts to a stop inside the tape.";
                default -> "Run the starter code once. Then change the distance on the return line so the robot stops inside the taped zone.";
            }));

            JPanel editor = section("Command editor");
            if (lesson == Page.ZONE) {
                choice = null;
                body = code(LessonCompiler.STARTER, 4);
                addTypingEditor(editor);
            } else {
                body = null;
                choice = new JComboBox<>();
                addChoices(editor);
            }
            run.setForeground(GREEN);
            run.setFont(font(14, Font.BOLD));
            editor.add(row(run, button("Reset robot", this::reset)));

            JPanel practice = section("Practice field");
            practice.add(heading("WPILib 2027 simulation", 13));
            practice.add(field);
            JPanel metrics = new JPanel(new GridLayout(1, 2, 12, 0));
            metrics.setBackground(PAPER);
            metrics.add(metric("Average encoder distance", encoder));
            metrics.add(metric("Run time", time));
            practice.add(metrics);
            practice.add(note(lesson == Page.MOVE || lesson == Page.TURN
                ? "Power cuts after 1.4 seconds. Watch the robot as it coasts."
                : "Aim to stop with the robot’s center between the yellow lines at 1.90 m and 2.40 m."));
            feedback.add(status);
            feedback.add(detail);
            practice.add(feedback);
            reflection.add(note(switch (lesson) {
                case MOVE -> "What did the robot do when the right motor ran at a different speed from the left?";
                case TURN -> "What happens to the average encoder reading when the wheels turn in opposite directions?";
                default -> "Where did the command cut power, and where did the robot stop?";
            }));
            int nextIndex = EXERCISES.indexOf(lesson) + 1;
            Page next = nextIndex < EXERCISES.size() ? EXERCISES.get(nextIndex) : Page.HOME;
            reflection.add(row(button(next == Page.HOME ? "Back to exercises →" : next.title + " →",
                () -> show(next))));
            practice.add(reflection);
            practice.add(row(editAgain));
            content.add(columns(editor, practice));
            reset();
        }

        private JComponent input() { return lesson == Page.ZONE ? body : choice; }

        private void addTypingEditor(JPanel editor) {
            body.setBorder(new EmptyBorder(6, 8, 6, 8));
            body.getAccessibleContext().setAccessibleName("Stop condition editor");
            ((AbstractDocument) body.getDocument()).setDocumentFilter(new DocumentFilter() {
                @Override public void insertString(FilterBypass filter, int offset, String text, AttributeSet style)
                        throws BadLocationException {
                    replace(filter, offset, 0, text, style);
                }
                @Override public void replace(FilterBypass filter, int offset, int length, String text, AttributeSet style)
                        throws BadLocationException {
                    if (text == null || filter.getDocument().getLength() - length + text.length() <= LessonCompiler.MAX_LENGTH)
                        super.replace(filter, offset, length, text, style);
                }
            });
            var codeScroll = new JScrollPane(body);
            codeScroll.setBorder(BorderFactory.createLineBorder(LINE));
            editor.add(codeScroll);
            editor.add(note("Return true to cut motor power. The encoder reads meters from the start. The wheels coast briefly after power cuts."));
            body.getDocument().addDocumentListener(new DocumentListener() {
                @Override public void insertUpdate(DocumentEvent event) { reset(); }
                @Override public void removeUpdate(DocumentEvent event) { reset(); }
                @Override public void changedUpdate(DocumentEvent event) {}
            });
        }

        private void addChoices(JPanel editor) {
            String label = switch (lesson) {
                case MOVE -> "Right motor input";
                case TURN -> "Motor inputs";
                default -> "Cutoff distance";
            };
            String starter = switch (lesson) {
                case MOVE -> "public void execute() {\n    drive.tankDrive(0.40, ___);\n}";
                case TURN -> "public void execute() {\n    drive.tankDrive(___, ___);\n}";
                default -> "return distanceMeters >= ___;";
            };
            List<Choice> options = switch (lesson) {
                case MOVE -> List.of(
                    Choice.motors("−0.40  Reverse", .40, -.40),
                    Choice.motors("0.00  Off", .40, 0),
                    Choice.motors("0.40  Forward", .40, .40));
                case TURN -> List.of(
                    Choice.motors("Left −0.10, right 0.10", -.10, .10),
                    Choice.motors("Left 0.10, right 0.10", .10, .10),
                    Choice.motors("Left 0.10, right −0.10", .10, -.10));
                default -> List.of(Choice.cutoff(.80), Choice.cutoff(2.50), Choice.cutoff(2.00));
            };
            choice.addItem(new Choice("Choose an answer", starter, null));
            options.forEach(choice::addItem);
            JTextArea snippet = code(starter, lesson == Page.COAST ? 1 : 3);
            snippet.setEditable(false);
            snippet.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(LINE), new EmptyBorder(9, 8, 9, 8)));
            editor.add(snippet);
            JLabel choiceLabel = heading(label, 14);
            choiceLabel.setLabelFor(choice);
            editor.add(choiceLabel);
            editor.add(row(choice));
            choice.addActionListener(e -> {
                reset();
                snippet.setText(choice.getItemAt(choice.getSelectedIndex()).code());
            });
        }

        private void cancelPending() {
            if (worker != null || timer != null) reset();
        }

        private void reset() {
            if (worker != null) {
                var previous = worker;
                worker = null;
                previous.cancel(true);
            }
            if (timer != null) {
                timer.stop();
                timer = null;
            }
            showPose(List.of(Practice.START), 0);
            message("", "", INK);
            reflection.setVisible(false);
            editAgain.setVisible(false);
            run.setEnabled(lesson == Page.ZONE || choice.getSelectedIndex() > 0);
        }

        private void start() {
            reset();
            run.setEnabled(false);
            boolean typing = lesson == Page.ZONE;
            if (typing) message("Compiling Java…", "", INK);
            String edit = typing ? body.getText() : null;
            Choice selected = typing ? null : (Choice) choice.getSelectedItem();
            // Compile and simulate in the background so the interface can still respond to Reset.
            worker = new SwingWorker<>() {
                @Override protected Practice.Run doInBackground() throws LessonCompiler.EditException {
                    var setup = typing ? new Practice.Setup(.40, .40, LessonCompiler.compile(edit)) : selected.setup();
                    return Practice.run(setup);
                }

                @Override protected void done() {
                    // The learner may have reset the field or started another run while this one was finishing.
                    if (worker != this) return;
                    worker = null;
                    try { play(get()); }
                    catch (ExecutionException problem) {
                        if (problem.getCause() instanceof LessonCompiler.EditException error)
                            message(error.diagnostic ? "Compiler error." : "Check the edit.", error.getMessage(), ERROR);
                        else {
                            problem.getCause().printStackTrace();
                            message("Simulation error.", "Reset the robot and try again.", ERROR);
                        }
                        run.setEnabled(true);
                        editAgain.setVisible(true);
                    } catch (InterruptedException problem) {
                        Thread.currentThread().interrupt();
                        reset();
                    }
                }
            };
            worker.execute();
        }

        private void play(Practice.Run result) {
            message("Robot running.", "", INK);
            boolean stacked = content.getWidth() < 780;
            if (stacked) SwingUtilities.invokeLater(() -> {
                if (timer != null) field.scrollRectToVisible(new Rectangle(field.getSize()));
            });
            long started = System.nanoTime();
            int last = result.frames().size() - 1;
            timer = new Timer(20, e -> {
                if (timer != e.getSource()) return;
                // Use elapsed time to pick a recorded frame so a slow redraw does not slow the whole replay.
                int index = Math.min(last, (int) ((System.nanoTime() - started) / 20_000_000L));
                showPose(result.frames(), index);
                if (index != last) return;
                timer.stop();
                timer = null;
                var outcome = lesson == Page.TURN ? Practice.turnResult(result) : Practice.result(lesson == Page.MOVE, result);
                message(outcome.title(), outcome.detail(), outcome.passed() ? GREEN : INK);
                reflection.setVisible(outcome.passed());
                editAgain.setVisible(true);
                run.setEnabled(true);
            });
            timer.start();
        }

        private void showPose(List<Practice.Frame> frames, int index) {
            var pose = frames.get(index);
            field.showFrame(frames, index);
            encoder.setText(String.format(Locale.ROOT, "%.2f m", pose.distance()));
            time.setText(String.format(Locale.ROOT, "%.2f s", pose.time()));
        }

        private void message(String title, String explanation, Color color) {
            feedback.setVisible(!title.isEmpty());
            status.setForeground(color);
            status.setText(title);
            detail.setText(explanation);
            detail.setVisible(!explanation.isEmpty());
        }
    }

    private static JPanel metric(String label, JLabel value) {
        JPanel result = column();
        result.add(heading(label, 14));
        result.add(value);
        return result;
    }

    private static Font font(int size, int style) { return new Font(Font.SANS_SERIF, style, size); }
    private static JLabel heading(String text, int size) {
        var label = new JLabel(text);
        label.setFont(font(size, Font.BOLD));
        label.setForeground(INK);
        label.setBorder(new EmptyBorder(4, 0, 5, 0));
        return label;
    }

    private static JTextArea note(String text) {
        var area = new JTextArea(text);
        area.setFont(font(15, Font.PLAIN));
        area.setEditable(false);
        area.setFocusable(false);
        area.setOpaque(false);
        area.setLineWrap(true);
        area.setWrapStyleWord(true);
        area.setBorder(new EmptyBorder(4, 0, 9, 0));
        area.setForeground(INK);
        return area;
    }

    private static JTextArea code(String text, int rows) {
        var area = new JTextArea(text, rows, 1);
        area.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 14));
        area.setBackground(PAPER);
        area.setForeground(INK);
        area.setBorder(new EmptyBorder(9, 8, 9, 8));
        area.setTabSize(4);
        return area;
    }

    private static JButton button(String title, Runnable action) {
        var button = new JButton(title);
        button.setFont(font(14, Font.PLAIN));
        button.addActionListener(e -> action.run());
        return button;
    }

    private static JPanel section(String title) {
        JPanel panel = column();
        panel.setBorder(BorderFactory.createMatteBorder(1, 0, 0, 0, LINE));
        panel.add(heading(title, 20));
        return panel;
    }

    private static JPanel row(JComponent... items) {
        var panel = new JPanel(new FlowLayout(FlowLayout.LEADING, 5, 5));
        panel.setBackground(PAPER);
        for (var item : items) panel.add(item);
        return panel;
    }

    private static JPanel column() {
        var panel = new JPanel(new PageLayout(false));
        panel.setBackground(PAPER);
        return panel;
    }

    private static JPanel columns(JPanel first, JPanel second) {
        var panel = new JPanel(new PageLayout(true));
        panel.setBackground(PAPER);
        panel.add(first);
        panel.add(second);
        return panel;
    }

    // Measure wrapped text at the available width before placing each row.
    private record PageLayout(boolean pair) implements LayoutManager {
        @Override public void addLayoutComponent(String name, Component component) {}
        @Override public void removeLayoutComponent(Component component) {}
        @Override public Dimension minimumLayoutSize(Container parent) { return preferredLayoutSize(parent); }
        @Override public Dimension preferredLayoutSize(Container parent) {
            int width = parent.getWidth() > 0 ? parent.getWidth() : 1000;
            return new Dimension(width, arrange(parent, width, false));
        }
        @Override public void layoutContainer(Container parent) { arrange(parent, parent.getWidth(), true); }

        private int arrange(Container parent, int width, boolean place) {
            Insets inset = parent.getInsets();
            int available = Math.max(1, width - inset.left - inset.right);
            boolean sideBySide = pair && available >= 730;
            int childWidth = sideBySide ? (available - 24) / 2 : available;
            int x = inset.left, y = inset.top, tallest = 0;
            for (Component child : parent.getComponents()) {
                if (!child.isVisible()) continue;
                int height = heightOf(child, childWidth);
                if (place) child.setBounds(x, y, childWidth, height);
                if (sideBySide) {
                    x += childWidth + 24;
                    tallest = Math.max(tallest, height);
                } else {
                    y += height + (pair ? 16 : 0);
                }
            }
            return y + tallest + inset.bottom;
        }

        private static int heightOf(Component child, int width) {
            if (child instanceof Container nested && nested.getLayout() instanceof PageLayout layout)
                return layout.arrange(nested, width, false);
            if (child instanceof JTextArea area && area.getLineWrap()) {
                Insets inset = area.getInsets();
                var view = area.getUI().getRootView(area);
                view.setSize(Math.max(1, width - inset.left - inset.right), Integer.MAX_VALUE);
                return (int) Math.ceil(view.getPreferredSpan(javax.swing.text.View.Y_AXIS)) + inset.top + inset.bottom;
            }
            return child.getPreferredSize().height;
        }
    }

    private static final class Content extends JPanel implements Scrollable {
        Content() {
            setLayout(new PageLayout(false));
            setBackground(PAPER);
            setBorder(new EmptyBorder(22, 25, 26, 25));
        }
        @Override public Dimension getPreferredScrollableViewportSize() { return getPreferredSize(); }
        @Override public int getScrollableUnitIncrement(Rectangle visible, int axis, int direction) { return 20; }
        @Override public int getScrollableBlockIncrement(Rectangle visible, int axis, int direction) { return visible.height - 20; }
        @Override public boolean getScrollableTracksViewportWidth() { return true; }
        @Override public boolean getScrollableTracksViewportHeight() { return false; }
    }

    private static final class RobotMark implements Icon {
        @Override public int getIconWidth() { return 27; }
        @Override public int getIconHeight() { return 22; }
        @Override public void paintIcon(Component c, Graphics g, int x, int y) {
            g.setColor(GREEN);
            g.fillRoundRect(x + 1, y + 13, 25, 8, 7, 7);
            g.drawPolyline(new int[]{x + 3, x + 3, x + 9, x + 13, x + 17, x + 15, x + 21, x + 24},
                new int[]{y + 13, y + 10, y + 10, y + 2, y + 2, y + 10, y + 10, y + 13}, 8);
            g.setColor(PAPER);
            for (int wheel = 0; wheel < 3; wheel++) g.fillOval(x + 4 + 8 * wheel, y + 15, 4, 4);
        }
    }
}
