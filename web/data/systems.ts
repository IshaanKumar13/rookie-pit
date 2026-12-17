export const systems = [
  {
    name: "Swerve drivetrain",
    detail: "Chassis & wheel modules",
    icon: "drive",
    tone: "purple",
    lesson: 4,
    about:
      "Four independent corners steer and drive the robot. Each module bolts to the 2 × 1 inch aluminum frame.",
    specs: {
      "Drive / steer": "Kraken X60 × 2 per corner",
      "Drive reduction": "6.75:1 · 4 in wheel",
      "CAN IDs": "1–4 drive · 5–8 steer",
      Encoders: "CANcoder 11–14",
      Protection: "40 A per controller",
      "Java class": "DriveSubsystem",
    },
  },
  {
    name: "Alliance bumpers",
    detail: "Padding & team numbers",
    icon: "shield",
    tone: "blue",
    lesson: 0,
    about:
      "Fabric wraps two rows of foam on rigid backing. The corners stay padded when the robot contacts another bumper.",
    specs: {
      Team: "6324",
      Frame: "27 × 27 in",
      Material: "Pool noodles & backing",
      "Required zone": "2.5–5.75 in above floor",
      Reference: "2026 R402–R406",
    },
  },
  {
    name: "Control system",
    detail: "Electronics & wiring",
    icon: "chip",
    tone: "orange",
    lesson: 8,
    about:
      "The battery feeds the PDH through the main breaker. The roboRIO sends commands on CAN and receives driver input through the radio.",
    specs: {
      Power: "12 V SLA · 120 A main",
      Controller: "roboRIO 2.0 · CAN 0",
      Distribution: "REV PDH · CAN 20",
      Radio: "VH-109 Ethernet bridge",
      Auxiliary: "VRM · regulated supply",
      "Java class": "PowerDistribution",
    },
  },
  {
    name: "Intake & conveyor",
    detail: "Rollers & four-bar arms",
    icon: "intake",
    tone: "teal",
    lesson: 6,
    about:
      "Parallel links carry the compliant roller over the bumper. The belts bring a piece past a beam break into the scoring mechanism.",
    specs: {
      Motors: "NEO · SPARK MAX",
      "Roller reduction": "3:1",
      "CAN IDs": "21 intake · 22 belt",
      Protection: "40 A per controller",
      "Java class": "IntakeSubsystem",
    },
  },
  {
    name: "Elevator & scorer",
    detail: "Lift stages & flywheels",
    icon: "lift",
    tone: "pink",
    lesson: 7,
    about:
      "Belt-driven rails lift the carriage. A pair of powered rollers and a clear hood guide the game piece out. Limit switches mark the ends of travel.",
    specs: {
      Motors: "NEO Vortex · SPARK Flex",
      "Lift reduction": "12:1",
      "CAN IDs": "23 lift · 24, 25 rollers",
      Protection: "40 A per controller",
      "Java class": "ElevatorSubsystem",
    },
  },
  {
    name: "Vision & sensors",
    detail: "Camera, gyro & beam break",
    icon: "camera",
    tone: "indigo",
    lesson: 15,
    about:
      "The camera observes AprilTags. The Pigeon 2 measures rotation, and the beam break reports whether a game piece is present.",
    specs: {
      Camera: "Limelight · Ethernet",
      Gyro: "Pigeon 2 · CAN 30",
      "Beam break": "roboRIO DIO 0",
      "Java class": "VisionSubsystem",
    },
  },
] as const;
