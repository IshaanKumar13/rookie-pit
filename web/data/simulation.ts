export type Mode = "Inspect" | "Swerve" | "Power & CAN";
export type Fault = "None" | "Tripped breaker" | "Unplugged CAN" | "Brownout";
export type Drive = [number, number, number];
export type Settings = {
  focus: number;
  explosion: number;
  xray: boolean;
  red: boolean;
  fov: boolean;
  view: number;
  reset: number;
  mode: Mode;
  drive: Drive;
  fault: Fault;
  lift: number;
  intake: number;
  diagnostic: number;
};
export const initial: Settings = {
  focus: -1,
  explosion: 0,
  xray: false,
  red: false,
  fov: false,
  view: 0,
  reset: 0,
  mode: "Inspect",
  drive: [1.1, 0, 0.8],
  fault: "None",
  lift: 0,
  intake: 0,
  diagnostic: -1,
};
export const views = ["Perspective", "Front", "Side", "Rear", "Top"];
export const corners = [
  { label: "Front left", x: 10, z: 10 },
  { label: "Front right", x: -10, z: 10 },
  { label: "Rear left", x: 10, z: -10 },
  { label: "Rear right", x: -10, z: -10 },
];

// WPILib uses forward and left in meters. The model faces +Z with +X on its left.
export function swerve([forward, left, omega]: Drive) {
  return corners.map(({ x, z }) => {
    const vx = forward - omega * x * 0.0254;
    const vy = left + omega * z * 0.0254;
    return { angle: Math.atan2(vy, vx), speed: Math.hypot(vx, vy) };
  });
}

export const faults = {
  None: [
    "12.4 V",
    "All nodes online",
    "Power branches from the PDH. CAN carries messages along one terminated line.",
  ],
  "Tripped breaker": [
    "12.3 V",
    "Drive 1 offline",
    "Only the front left drive loses power. The CAN pair still reaches the remaining nodes.",
  ],
  "Unplugged CAN": [
    "12.4 V",
    "Missing messages",
    "The link after the PDH is open. The downstream controllers and encoder still have power, but the roboRIO can’t reach them.",
  ],
  Brownout: [
    "6.1 V",
    "Outputs inhibited",
    "Voltage has collapsed across all branches under load. Compare battery condition and connection resistance before restarting.",
  ],
} satisfies Record<Fault, string[]>;

// The roller and the lesson readout share the same four-bar geometry in inches.
export function intakePosition(fraction: number) {
  const angle = 0.046 - fraction * 1.3;
  return { angle, height: 9.05 - 14.8 * Math.sin(angle), reach: 6 + 14.8 * Math.cos(angle) };
}
