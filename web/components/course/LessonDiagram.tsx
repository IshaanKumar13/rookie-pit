import type { ReactNode } from "react";
import styles from "./Player.module.css";

const blue = "#0056d2",
  ink = "#253850",
  teal = "#007264",
  pale = "#e6f0ff",
  amber = "#a24b07";
function label(x: number, y: number, text: string, fill = ink) {
  return (
    <text key={x + ":" + y} x={x} y={y} textAnchor="middle" fill={fill}>
      {text}
    </text>
  );
}
function box(x: number, y: number, w: number, text: string) {
  return (
    <g key={text}>
      <rect x={x - w / 2} y={y - 24} width={w} height="48" rx="4" fill={pale} stroke={blue} strokeWidth="2" />
      {label(x, y + 7, text)}
    </g>
  );
}
function arrow(x: number, y: number, dx: number, dy: number, color = blue) {
  const len = Math.hypot(dx, dy);
  return (
    <g transform={`translate(${x} ${y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} fill={color}>
      <path d={`M0 -2H${len - 10}V-7L${len} 0L${len - 10} 7V2H0Z`} />
    </g>
  );
}
function gear(cx: number, teeth: number, phase: number, color: string) {
  // The pitch radii must sum to the shaft spacing.
  const r = teeth * 2.5;
  const points = Array.from({ length: teeth * 4 }, (_, i) => {
    const a = ((i / 4 + phase - 0.375) * 2 * Math.PI) / teeth;
    const radius = r + (i % 4 === 1 || i % 4 === 2 ? 4 : -5);
    return [cx + radius * Math.cos(a), 110 + radius * Math.sin(a)].join(",");
  });
  return (
    <g>
      <polygon points={points.join(" ")} fill={pale} stroke={color} strokeWidth="2" />
      <circle cx={cx} cy="110" r={r} stroke={color} strokeDasharray="3 4" fill="none" />
      <circle cx={cx} cy="110" r="10" fill={color} />
    </g>
  );
}
function battery() {
  return (
    <>
      <path
        d="M56 69H224V177H56ZM76 69V52H101V69M179 69V52H204V69"
        fill={pale}
        stroke={ink}
        strokeWidth="3"
      />
      <path
        d="M102 69L127 100L114 117L136 147M76 94H98M87 83V105M182 94H204"
        stroke={amber}
        strokeWidth="5"
        fill="none"
      />
      {label(140, 29, "Stop use", amber)}
      {label(140, 210, "Crack · heat · swelling", amber)}
      {label(427, 29, "Trained adult’s spill kit", teal)}
      {["Splash goggles", "Acid-resistant gloves", "Neutralizer", "Leakproof plastic bin"].map((s, i) => (
        <g key={s}>
          <path d={`M292 ${60 + 42 * i}l6 6 13 -14`} stroke={teal} strokeWidth="4" fill="none" />
          <text x="325" y={68 + 42 * i}>
            {s}
          </text>
        </g>
      ))}
    </>
  );
}
function pivot() {
  return (
    <>
      {[80, 473].map((x) => (
        <rect key={x} x={x} y="52" width="30" height="138" fill="#cbd6e3" stroke={ink} />
      ))}
      <path d="M45 99H80V141H45ZM80 110H550V130H80ZM503 98H535V142H503Z" fill={ink} />
      {[110, 353].map((x) => (
        <rect key={x} x={x} y="99" width={x === 110 ? 137 : 120} height="42" fill={pale} stroke={ink} />
      ))}
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(0 240) scale(1 -1)" : ""}>
          <rect x="247" y="97" width="106" height="13" fill={blue} />
          <rect x="247" y="61" width="106" height="12" fill={teal} />
          <rect x="232" y="42" width="136" height="19" fill="#b6dcd5" />
          {[268, 300, 332].map((x) => (
            <circle key={x} cx={x} cy="85" r="12" stroke={ink} fill="white" />
          ))}
        </g>
      ))}
      <path
        d="M95 40V54M300 29V43M172 66V99M203 213L267 105M416 209L340 154M555 89L542 112"
        fill="none"
        stroke={ink}
        strokeWidth="2"
      />
      {label(95, 30, "Outer plate")}
      {label(300, 23, "Moving arm", teal)}
      {label(173, 60, "Spacer")}
      {label(556, 80, "Bolt")}
      {label(170, 232, "Inner race", blue)}
      {label(447, 232, "Bearing balls")}
    </>
  );
}
function wheels() {
  return (
    <>
      {label(144, 25, "Tank · left turn")}
      {label(446, 25, "Swerve · pure turn")}
      {[144, 446].map((center) => (
        <g key={center}>
          <rect x={center - 67} y="100" width="134" height="100" fill={pale} stroke={ink} strokeWidth="2" />
          <path
            d={`M${center + 16} 162a21 21 0 1 0 -34 0l-2 -12m2 12l-11 -3`}
            fill="none"
            stroke={teal}
            strokeWidth="3"
          />
          {label(center, 157, "ω", teal)}
          {[-1, 1].flatMap((side) =>
            [-1, 1].map((end) => {
              const x = center + side * 67,
                y = 150 + end * 50;
              const dx = center === 144 ? 0 : 36 * end,
                dy = center === 144 ? (side < 0 ? -32 : -64) : -48 * side;
              return (
                <g key={side + ":" + end}>
                  <rect
                    x={x - 16}
                    y={y - 7}
                    width="32"
                    height="14"
                    rx="2"
                    fill={ink}
                    transform={`rotate(${(Math.atan2(dy, dx) * 180) / Math.PI} ${x} ${y})`}
                  />
                  {arrow(x, y, dx, dy)}
                </g>
              );
            }),
          )}
        </g>
      ))}
      <path d="M77 217V231M211 217V231M77 224H211" stroke={ink} strokeWidth="2" />
      {label(144, 253, "Trackwidth")}
      {label(446, 274, "Tangent to turn", blue)}
    </>
  );
}
function bus() {
  return (
    <>
      {label(300, 21, "CAN · one shared pair")}
      <path d="M47 82H553M47 93H553" stroke={teal} strokeWidth="4" />
      {box(114, 87, 111, "roboRIO")}
      {box(278, 87, 86, "PDH")}
      {box(450, 87, 134, "Controller")}
      {[47, 553].map((x) => (
        <g key={x}>
          <path
            d={`M${x} 82V59h${x < 100 ? -20 : 20}v55h${x < 100 ? 20 : -20}V93`}
            stroke={ink}
            fill="none"
            strokeWidth="2"
          />
          <rect x={x < 100 ? 20 : 566} y="73" width="14" height="27" fill={ink} />
          {label(x, 49, "120 Ω")}
        </g>
      ))}
      {label(300, 142, "1 / R = 1 / 120 + 1 / 120     →     R = 60 Ω", teal)}
      {label(300, 185, "PWM · one signal per port")}
      {box(126, 256, 144, "roboRIO")}
      {box(463, 223, 152, "Controller A")}
      {box(463, 289, 152, "Controller B")}
      <path d="M198 245H258L330 223H386M198 267H258L330 289H386" fill="none" stroke={blue} strokeWidth="3" />
    </>
  );
}
function voltage() {
  const current = [0, 10, 25, 60, 180, 200, 185, 65, 40, 20, 10];
  const y = (v: number) => 220 - (v - 6) * 24;
  return (
    <>
      {[6, 8, 10, 12].map((v) => (
        <g key={v}>
          <path d={`M65 ${y(v)}H525`} stroke="#cbd6e3" />
          {label(35, y(v) + 6, String(v), blue)}
        </g>
      ))}
      {[0, 100, 200].map((i) => label(556, 226 - i * 0.75, String(i), amber))}
      {label(131, 22, "Voltage (V)", blue)}
      {label(452, 22, "Current (A)", amber)}
      <path d="M65 36V220H525V36" fill="none" stroke={ink} strokeWidth="2" />
      <path d={`M65 ${y(6.8)}H525`} stroke={ink} strokeDasharray="4 4" strokeWidth="2" />
      {label(126, 190, "6.8 V")}
      {label(125, 49, "12.6 V", blue)}
      <polyline
        points={current.map((i, n) => [65 + n * 46, 220 - i * 0.75].join(",")).join(" ")}
        stroke={amber}
        strokeDasharray="8 5"
        strokeWidth="4"
        fill="none"
      />
      <polyline
        points={current.map((i, n) => [65 + n * 46, y(12.6 - 0.03 * i)].join(",")).join(" ")}
        stroke={blue}
        strokeWidth="4"
        fill="none"
      />
      {[0, 1, 2, 3, 4, 5].map((i) => label(65 + 92 * i, 246, String(i)))}
      {label(295, 275, "Elapsed time (s)")}
    </>
  );
}
function plot(id: string): [string, number, ReactNode] | undefined {
  switch (id) {
    case "workflow":
      return [
        "After the match, tell the pit crew what changed and what the driver observed.",
        168,
        <>
          {box(68, 48, 110, "Pit")}
          {arrow(127, 48, 33, 0)}
          {box(223, 48, 118, "Queue")}
          {arrow(286, 48, 33, 0)}
          {box(377, 48, 106, "Field")}
          {arrow(436, 48, 23, 0)}
          {box(525, 48, 123, "Handoff")}
          <path d="M525 72V120H68V99" stroke={blue} strokeWidth="3" fill="none" />
          {arrow(68, 103, 0, -28)}
          {label(300, 150, "Review the log before the next match")}
        </>,
      ];
    case "battery":
      return [
        "Keep others clear and alert event safety staff. Leave spill response to trained adults.",
        232,
        battery(),
      ];
    case "fasteners":
      return [
        "Section through an arm pivot. The spacers clamp the inner races and leave the outer races free to turn with the arm.",
        246,
        pivot(),
      ];
    case "wheel-speed":
      return [
        "Top view, front up. Longer blue arrows mean higher wheel speed. Both robots turn counterclockwise.",
        290,
        wheels(),
      ];
    case "reduction":
      return [
        "A 3 to 1 reduction gives one third the speed and ideally three times the torque.",
        225,
        <>
          {gear(168, 12, 0, blue)}
          {gear(288, 36, 0.5, teal)}
          {label(90, 62, "12 teeth", blue)}
          {label(481, 65, "36 teeth", teal)}
          {label(80, 164, "900 rpm")}
          {label(490, 164, "300 rpm")}
          {arrow(120, 78, 0, 55)}
          {arrow(398, 78, 0, 55, teal)}
        </>,
      ];
    case "power":
      return [
        "One motor branch. The 40 A breaker sits in the PDH. The black line is the negative return path.",
        232,
        <>
          <path d="M76 76H523V166H76Z" stroke={ink} strokeWidth="4" fill="none" />
          <path d="M76 76H523" stroke="#b91c1c" strokeWidth="5" />
          {box(77, 76, 122, "Battery")}
          {box(223, 76, 132, "120 A main")}
          {box(365, 76, 114, "PDH")}
          {box(523, 76, 121, "40 A")}
          {arrow(523, 101, 0, 36)}
          {box(523, 166, 140, "Controller")}
          {arrow(407, 166, -55, 0, ink)}
          {label(90, 32, "+12 V")}
          {label(262, 198, "Return (−)")}
        </>,
      ];
    case "can":
      return [
        "The two end resistors bridge the same CAN pair. PWM outputs each use a separate signal connection.",
        330,
        bus(),
      ];
    case "voltage":
      return [
        "Illustrative 30 mΩ model. The dashed current spike coincides with a dip below the 6.8 V PWM supply warning level.",
        289,
        voltage(),
      ];
    case "bindings":
      return [
        "With a ±0.1 deadband the center is flat. Output reaches ±1 at full travel.",
        300,
        <>
          <path d="M64 144H540M300 36V254" stroke={ink} strokeWidth="2" />
          <path d="M78 39H522V249H78Z" stroke="#cbd6e3" strokeDasharray="5 3" fill="none" />
          <rect x="278" width="44" y="39" height="210" fill={pale} />
          <path d="M78 249L278 144H322L522 39" fill="none" stroke={blue} strokeWidth="5" />
          {label(300, 24, "Output")}
          {label(300, 287, "Stick input")}
          {label(81, 135, "−1")}
          {label(525, 135, "1")}
          {label(258, 131, "−0.1")}
          {label(347, 166, "0.1")}
          {label(257, 48, "1")}
          {label(255, 247, "−1")}
        </>,
      ];
    case "odometry":
      return [
        "For a straight segment, Δx = distance × cos θ and Δy = distance × sin θ. Measure heading counterclockwise from field +X.",
        256,
        <>
          <path d="M82 208H470V40Z" fill={pale} />
          {arrow(82, 208, 460, 0, ink)}
          {arrow(82, 208, 0, -181, ink)}
          {arrow(82, 208, 388, -168)}
          <path
            d="M470 40V208M453 208V191H470M185 208A103 103 0 0 0 176 167"
            stroke={teal}
            strokeWidth="3"
            fill="none"
          />
          {label(54, 30, "+Y")}
          {label(562, 215, "+X")}
          {label(277, 238, "Δx")}
          {label(501, 128, "Δy", teal)}
          {label(207, 190, "θ", teal)}
          {label(238, 112, "Distance", blue)}
        </>,
      ];
  }
}
export function LessonDiagram({ id }: { id: string }) {
  const diagram = plot(id);
  if (!diagram) return null;
  const [caption, height, drawing] = diagram;
  return (
    <figure className={styles.lessonDiagram}>
      <svg
        viewBox={`0 0 600 ${height}`}
        aria-label={caption}
        role="img"
        fill={ink}
        fontSize="22"
        fontWeight="600"
      >
        {drawing}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
