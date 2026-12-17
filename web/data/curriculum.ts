import { intakePosition } from "./simulation";

export const tracks = [
  { title: "FRC Foundations & Safety", icon: "shield", tone: "blue" },
  { title: "Mechanical & Drivetrain Systems", icon: "drive", tone: "purple" },
  { title: "Electrical, Pneumatics & Control System", icon: "bolt", tone: "orange" },
  { title: "WPILib Java Programming & Vision", icon: "code", tone: "teal" },
];
export const manual = "https://firstfrc.blob.core.windows.net/frc2026/Manual/HTML/2026GameManual.htm";
const safety = "https://www.firstinspires.org/hubfs/web/program/all/safety-manual.pdf";
const wpilib = "https://docs.wpilib.org/en/stable/docs/";
const software = wpilib + "software/";
const hardware = wpilib + "hardware/hardware-basics/";

type Experiment = {
  label: string;
  range: [number, number, number, number];
  unit: string;
  input: string;
  output: string;
  result: (n: number) => string;
};
export type Lesson = {
  title: string;
  system: number;
  min: number;
  intro: string;
  detail: string;
  tryIt: string;
  lab: Experiment;
  code?: [string, string][];
  checks?: string[];
  question: string;
  answers: string[];
  correct: number;
  why: string;
  source: string;
};

export const lessons: Lesson[] = [
  {
    title: "Robot rules & inspection",
    system: 1,
    min: 8,
    intro:
      "Wrap a string around the fixed frame in its starting position, leaving the bumpers out. A 27 × 27 in chassis measures 108 in around. The 2026 starting limits are 110 in around and 30 in tall.",
    detail:
      "R103 allows 115 lb without bumpers, the battery and its connector half, or event location tags. With bumpers, R408 caps that configuration at 135 lb. Backed padding must fill the entire 2.5–5.75 in band above the floor during normal driving.",
    tryIt: "Change one frame dimension. Find the longest side you can pair with a 27 in side.",
    lab: {
      label: "Frame length",
      range: [24, 32, 1, 27],
      unit: " in",
      input: "27 in wide",
      output: "Perimeter",
      result: (n) => 2 * (27 + n) + " in · " + (n <= 28 ? "Pass" : "Too long"),
    },
    checks: [
      "Measure the fixed perimeter and starting height.",
      "Weigh the configuration with and without bumpers.",
      "Check padding height, corner coverage and numbers.",
    ],
    question: "Which inspection reading needs a change?",
    answers: ["108 in perimeter", "116 lb under R103", "29 in starting height"],
    correct: 1,
    why: "The R103 configuration exceeds 115 lb. The other readings are below their limits.",
    source: manual,
  },
  {
    title: "Fasteners & moving joints",
    system: 0,
    min: 6,
    intro:
      "The chassis carries impacts through aluminum tubing. Bolts clamp the plates, washers spread the load and a locking nut resists loosening under vibration.",
    detail:
      "A pivot should turn on its bearing or bushing. Tightening a bolt against an unsupported gap can bend the side plates. A spacer supports the inner races so the joint can turn without side play.",
    tryIt:
      "Stack two ⅛ in plates and add a spacer. Compare the stack with the smooth portion of a bolt before selecting hardware.",
    lab: {
      label: "Spacer length",
      range: [0, 1.5, 0.125, 0.5],
      unit: " in",
      input: "Two plates",
      output: "Grip length",
      result: (n) => (0.25 + n).toFixed(3) + " in",
    },
    question: "A joint binds when the bolt is snug. What do you check first?",
    answers: ["Spacer and bearing stack", "Motor CAN ID", "Bumper fabric"],
    correct: 0,
    why: "The inner races need support. A missing spacer can put clamping force on the moving parts.",
    source: manual,
  },
  {
    title: "Battery safety",
    system: 2,
    min: 6,
    intro:
      "A 12 V sealed lead-acid battery stores enough energy to heat a shorted tool rapidly. Wear safety glasses, remove conductive jewelry, cover the terminals and use a cart or a secure two-handed grip.",
    detail:
      "Keep a damaged or leaking battery out of service. Keep others away and tell a mentor or event safety staff immediately. Follow the battery safety data sheet and the FIRST safety manual.",
    tryIt:
      "Compare the voltage drop under two simulated loads. This is a calculation, not a battery test procedure.",
    lab: {
      label: "Current",
      range: [0, 160, 10, 50],
      unit: " A",
      input: "12.6 V · 20 mΩ",
      output: "Under load",
      result: (n) => (12.6 - 0.02 * n).toFixed(1) + " V",
    },
    question: "A case has cracked. What is the next step?",
    answers: ["Use it for one match", "Charge it separately", "Keep people clear and alert a mentor"],
    correct: 2,
    why: "A cracked case can leak acid. Trained personnel handle the battery under the team’s safety plan.",
    source: safety,
  },
  {
    title: "Pit workflow",
    system: 3,
    min: 5,
    intro:
      "Assign a lead to coordinate the mechanical, electrical and controls checks. Before touching the robot, disable it, disconnect power, release stored energy and secure raised parts with a mentor.",
    detail:
      "After repairs, account for tools, clear the work area and call out the planned motion. Test only in an approved area with the team ready. Log changes and ask the inspector whether reinspection is needed.",
    tryIt:
      "Model how a short queue window affects a sequential checklist. If time runs out, tell the queue lead and finish safely.",
    lab: {
      label: "Minutes available",
      range: [1, 12, 1, 8],
      unit: " min",
      input: "3 + 2 + 2 min",
      output: "Time margin",
      result: (n) => n - 7 + " min",
    },
    checks: [
      "Confirm the robot is safe to approach.",
      "Record repairs and clear the work area.",
      "Review test results before heading to queue.",
    ],
    question: "A lift is raised when the robot is disabled. Is it safe to reach under it?",
    answers: [
      "Yes, if the LEDs are off",
      "No, secure the load and isolate energy first",
      "Yes, if a driver holds the joystick",
    ],
    correct: 1,
    why: "Gravity and other stored energy can move a mechanism even with the robot disabled.",
    source: safety,
  },
  {
    title: "Swerve vs. tank drive",
    system: 0,
    min: 9,
    intro:
      "Tank drive turns by changing the speeds of its two sides. Fixed wheels cannot strafe. Swerve points each wheel independently, so the driver can translate and rotate at the same time.",
    detail:
      "Every wheel gets the same translation vector. Rotation adds a tangent vector that depends on the corner’s position. For pure rotation, opposite corners point in opposite directions.",
    tryIt:
      "Turn the rotation input up with forward speed held at 1 m/s. Compare the left and right wheels. Open Swerve mode to try a pure spin.",
    lab: {
      label: "Rotation",
      range: [-2, 2, 0.1, 0],
      unit: " rad/s",
      input: "1 m/s forward",
      output: "Front left",
      result: (n) => Math.hypot(1 - 0.254 * n, 0.254 * n).toFixed(2) + " m/s",
    },
    question: "How can a swerve robot strafe without turning?",
    answers: [
      "Point every module sideways at equal speed",
      "Reverse one side only",
      "Aim each wheel around the center",
    ],
    correct: 0,
    why: "The wheel velocity vectors agree, so they translate the chassis together.",
    source: software + "kinematics-and-odometry/swerve-drive-kinematics.html",
  },
  {
    title: "Brushless motors & gear ratios",
    system: 0,
    min: 8,
    intro:
      "A Kraken X60 includes a Talon FX controller. A REV NEO uses an external controller such as a SPARK MAX. A NEO Vortex can plug directly into a SPARK Flex. Check motor, controller and mounting compatibility together.",
    detail:
      "A 6.75:1 reduction turns the output once every 6.75 motor rotations. More reduction trades speed for torque. Actual output also depends on friction and motor load.",
    tryIt: "Compare a 6.75:1 drive with a 12:1 reduction at the same motor speed. Use motor rpm ÷ reduction.",
    lab: {
      label: "Reduction",
      range: [3, 12, 0.25, 6.75],
      unit: ":1",
      input: "5,400 rpm",
      output: "Wheel speed",
      result: (n) => Math.round(5400 / n) + " rpm",
    },
    question: "How many wheel turns follow 27 motor turns at 6.75:1?",
    answers: ["6.75", "4", "182.25"],
    correct: 1,
    why: "27 ÷ 6.75 gives four output revolutions. A wrong ratio also changes odometry.",
    source: manual,
  },
  {
    title: "Intakes, belts & chains",
    system: 3,
    min: 8,
    intro:
      "Parallel arms keep the intake roller aligned as it moves over the bumper. Flexible wheels compress slightly on contact. A conveyor takes over before the piece leaves the first roller.",
    detail:
      "Timing belts mesh with toothed pulleys. Chains mesh with sprockets. The driven speed is the motor speed times driver teeth divided by driven teeth. Misalignment or poor tension can make a belt skip.",
    tryIt: "Move the four-bar arm. Watch the two links stay parallel as the roller rises toward the frame.",
    lab: {
      label: "Stow intake",
      range: [0, 100, 1, 0],
      unit: "%",
      input: "Four-bar",
      output: "Roller height",
      result: (n) => intakePosition(n / 100).height.toFixed(1) + " in",
    },
    question: "A 12-tooth driver turns a 24-tooth pulley at what speed?",
    answers: ["Twice the input", "The same speed", "Half the input"],
    correct: 2,
    why: "Each revolution advances 12 teeth. The larger pulley needs 24 teeth to make a full turn.",
    source: manual,
  },
  {
    title: "Elevators & scoring rollers",
    system: 4,
    min: 8,
    intro:
      "A belt moves a carriage along the fixed rails. Bearings guide it while the cross brace keeps the rails square. The hood and paired rollers control how the piece leaves the carriage.",
    detail:
      "Set a known zero at the lower limit. At the upper switch, block further upward commands while allowing controlled motion away from the stop. An encoder alone can lose its reference.",
    tryIt: "Raise the carriage to the simulated upper switch, then move away from the limit.",
    lab: {
      label: "Lift travel",
      range: [0, 10, 0.5, 0],
      unit: " in",
      input: "Limit switch",
      output: "State",
      result: (n) => (n === 10 ? "Upper active" : n === 0 ? "Lower active" : "In travel"),
    },
    question: "Which command should be blocked at the top switch?",
    answers: ["Further upward motion", "Lowering the lift", "Reading the encoder"],
    correct: 0,
    why: "Prevent travel farther into the hard stop while preserving the ability to back away.",
    source: software + "wpilib-tools/robot-simulation/physics-sim.html",
  },
  {
    title: "Power distribution & breakers",
    system: 2,
    min: 9,
    intro:
      "Trace battery positive through the 120 A main breaker to the distribution hub. Each load has a positive branch and a return. The REV PDH and CTRE PDP distribute power, but their terminals and channels differ.",
    detail:
      "For the example motor controller, R621 allows one per branch at up to 40 A. R622 requires at least 12 AWG copper in the 31–40 A range. Use the table for the actual circuit, device and conductor. Never increase protection to hide a trip.",
    tryIt:
      "Compare ratings on one example controller branch with 12 AWG copper. A rating within the ceiling still needs the correct approved breaker type.",
    lab: {
      label: "Breaker",
      range: [20, 50, 5, 40],
      unit: " A",
      input: "One controller",
      output: "R621 limit",
      result: (n) => (n > 40 ? "Over 40 A" : "Within ceiling"),
    },
    question: "One motor stops while the other three run. Where do you start?",
    answers: ["The main battery only", "The affected branch and its controller", "The camera calibration"],
    correct: 1,
    why: "The running motors have power. Compare the stopped branch’s protection, wiring and controller state.",
    source: manual,
  },
  {
    title: "roboRIO, PWM & CAN",
    system: 2,
    min: 10,
    intro:
      "The roboRIO runs Java. PWM sends a pulse command on a dedicated port. CAN sends addressed messages and device status over a shared yellow and green pair. Use distinct IDs for devices of the same type and manufacturer.",
    detail:
      "CAN is a line with 120 Ω at each end. Here the PDH sits mid-chain with termination off. The far end is terminated after the sensors. A VH-109 bridges driver traffic to Ethernet. R702 specifies OpenMesh instead at events in China.",
    tryIt:
      "Vary the number of 120 Ω terminators. An isolated, unpowered ideal pair reads about 60 Ω with two in parallel.",
    lab: {
      label: "Terminators",
      range: [0, 3, 1, 2],
      unit: "",
      input: "120 Ω each",
      output: "Equivalent",
      result: (n) => (n ? 120 / n + " Ω" : "Open"),
    },
    question: "A powered controller disappears along with every node after it. What fits?",
    answers: ["A broken CAN pair upstream", "One loose roller", "A reversed joystick"],
    correct: 0,
    why: "CAN and motor power follow separate paths. An open pair can isolate a group of powered nodes.",
    source: hardware + "can-wiring-basics.html",
  },
  {
    title: "Pneumatics & control",
    system: 2,
    min: 7,
    intro:
      "An optional air circuit starts at the compressor and reservoir. A regulator supplies the working side. A Pneumatic Hub switches a solenoid to route air to a cylinder.",
    detail:
      "For 2026, R807 limits storage to 120 psi and R808 limits working pressure to 60 psi. Air can remain trapped after electrical shutdown. Follow the team’s supervised venting procedure before service.",
    tryIt:
      "Compare regulator settings on a virtual circuit. This robot’s intake uses an electric drive, so this is a separate design exercise.",
    lab: {
      label: "Working side",
      range: [20, 80, 5, 45],
      unit: " psi",
      input: "100 psi tank",
      output: "R808",
      result: (n) => (n > 60 ? "Over limit" : "Within limit"),
    },
    question: "Which device sets the working pressure?",
    answers: ["Solenoid", "Pressure switch", "Regulator"],
    correct: 2,
    why: "The switch senses pressure. The regulator limits downstream pressure to the chosen setting.",
    source: manual,
  },
  {
    title: "Diagnosing brownouts",
    system: 2,
    min: 8,
    intro:
      "When several motors accelerate, current rises. Resistance inside the battery and along connections causes voltage to sag. The roboRIO can restrict outputs to keep control electronics alive.",
    detail:
      "Compare logged battery voltage, total current and the time the fault occurred. A simultaneous drop across the robot suggests a common supply issue. A single dead branch points elsewhere.",
    tryIt:
      "Use V = 12.6 − I × 0.025 in this simplified supply. Compare the reading at idle with a high-current start.",
    lab: {
      label: "Total current",
      range: [0, 260, 10, 120],
      unit: " A",
      input: "25 mΩ path",
      output: "Bus voltage",
      result: (n) => (12.6 - 0.025 * n).toFixed(2) + " V",
    },
    question: "The entire robot cuts output during acceleration. Which log is most useful?",
    answers: ["Tag ID alone", "Battery voltage and total current together", "Lesson time"],
    correct: 1,
    why: "Correlate rising current with falling voltage. The combination can expose a weak supply or resistive connection.",
    source: software + "roborio-info/roborio-brownouts.html",
  },
  {
    title: "Command-based Java",
    system: 3,
    min: 11,
    intro:
      "A Subsystem owns hardware. A Command uses a subsystem for one behavior. RobotContainer creates the objects and binds controls. Select each Java line to trace a button press through this intake example.",
    detail:
      "These are excerpts from two classes. The roller field is a motor controller and driver is a CommandXboxController. The command claims the intake, so the scheduler can resolve competing requests.",
    tryIt:
      "Move from idle to pressed to released. The intake deploys for the run and the end action stops the roller.",
    lab: {
      label: "Button step",
      range: [0, 2, 1, 0],
      unit: "",
      input: "Driver A",
      output: "Roller",
      result: (n) => ["Idle · 0%", "Held · 55%", "Released · 0%"][n],
    },
    code: [
      ["class Intake extends SubsystemBase {", "Intake owns the roller controller and the command factory."],
      ["  Command collect() {", "Return a command that the scheduler can start later."],
      ["    return runEnd(() -> roller.set(0.55),", "Each scheduled cycle sets a positive duty cycle."],
      ["        () -> roller.stopMotor());", "When the command ends or is interrupted, stop the roller."],
      ["  }\n}", "The subsystem keeps the motor details private."],
      [
        "// Inside RobotContainer\ndriver.a().whileTrue(intake.collect());",
        "Holding A schedules collect. Releasing A cancels it and calls the end action.",
      ],
    ],
    question: "Where does the button binding belong?",
    answers: ["RobotContainer", "The CAN wiring", "The motor encoder"],
    correct: 0,
    why: "RobotContainer connects controls to commands. The subsystem keeps direct ownership of the hardware.",
    source: software + "commandbased/structuring-command-based-project.html",
  },
  {
    title: "PID & feedforward",
    system: 4,
    min: 12,
    intro:
      "A lift needs voltage just to hold its position. Feedforward estimates that effort. Feedback corrects what remains. P uses current error, I accumulates past error and D responds to the rate of change.",
    detail:
      "At a stationary target the example uses 0.6 V against gravity, Kp = 1.2 V/in and zero I and D. A real robot requires characterized gains, limits and a safe motion profile.",
    tryIt:
      "Keep the target at 6 in. Move the measured carriage height and see when the voltage changes sign.",
    lab: {
      label: "Measured height",
      range: [0, 10, 0.5, 2],
      unit: " in",
      input: "Target 6 in",
      output: "Voltage",
      result: (n) => (0.6 + 1.2 * (6 - n)).toFixed(1) + " V",
    },
    code: [
      [
        "var pid = new PIDController(1.2, 0, 0);",
        "Construct the controller once. These example gains use inches.",
      ],
      [
        "double correction = pid.calculate(heightIn, 6.0);",
        "Each cycle the controller subtracts measured height from the target.",
      ],
      [
        "double hold = feedforward.calculate(0.0);",
        "At zero requested velocity an ElevatorFeedforward provides the gravity term.",
      ],
      [
        "lift.setVoltage(hold + correction);",
        "At the target, the correction is zero. The gravity term remains.",
      ],
    ],
    question: "At 6 in with zero error, what is the example output?",
    answers: ["7.8 V", "0 V", "0.6 V"],
    correct: 2,
    why: "Gravity still acts. The feedforward supplies 0.6 V when the proportional contribution is zero.",
    source: software + "advanced-controls/controllers/feedforward.html",
  },
  {
    title: "Swerve kinematics & odometry",
    system: 0,
    min: 12,
    intro:
      "Kinematics maps chassis motion to wheel targets. Odometry estimates the reverse journey from measured wheel distances, steering angles and gyro heading. Keep module order identical in both directions.",
    detail:
      "WPILib uses meters, seconds and radians for chassis speeds. In robot coordinates positive X is forward, positive Y is left and positive rotation is counterclockwise. A slipping wheel can make distance estimates drift.",
    tryIt:
      "Set the simulated forward speed for two seconds with zero rotation. Compare expected travel with the result in meters.",
    lab: {
      label: "Forward speed",
      range: [-2, 2, 0.1, 1],
      unit: " m/s",
      input: "2 seconds",
      output: "Travel",
      result: (n) => (2 * n).toFixed(1) + " m",
    },
    code: [
      [
        "var speeds = new ChassisSpeeds(vx, 0, 0);",
        "The slider sets vx in meters per second. Lateral velocity and rotation stay at zero.",
      ],
      [
        "var targets = kinematics.toSwerveModuleStates(speeds);",
        "Convert the request to one speed and steering angle per module.",
      ],
      [
        "drive.setModuleStates(targets);",
        "This team-defined method sends the ordered states to the four module controllers.",
      ],
      [
        "Pose2d pose = odometry.update(yaw, positions);",
        "Update with a Rotation2d and measured SwerveModulePosition array, never the requested states.",
      ],
    ],
    question: "What belongs in the odometry update?",
    answers: [
      "Desired wheel speeds only",
      "Gyro heading and measured module positions",
      "Joystick angle alone",
    ],
    correct: 1,
    why: "Commands represent intent. Odometry tracks measured motion in a consistent module order.",
    source: software + "kinematics-and-odometry/swerve-drive-odometry.html",
  },
  {
    title: "AprilTags & pose estimation",
    system: 5,
    min: 12,
    intro:
      "An AprilTag has a known pose in the field layout. A camera observes the tag relative to its lens. The robot-to-camera transform connects those frames to the center of the robot.",
    detail:
      "Fuse trustworthy measurements with gyro and wheel updates. Use the camera capture timestamp on the estimator’s clock. Reject ambiguous observations and increase uncertainty for distant or poorly resolved tags.",
    tryIt:
      "At 2 m/s, vary the delay between exposure and delivery. The reported distance is how far the robot traveled while the image was processed.",
    lab: {
      label: "Camera latency",
      range: [0, 200, 10, 80],
      unit: " ms",
      input: "2 m/s travel",
      output: "Motion",
      result: (n) => (0.002 * n).toFixed(2) + " m",
    },
    code: [
      ["estimator.update(yaw, positions);", "Predict the current pose from wheel and gyro readings."],
      [
        "if (validTag && lowAmbiguity) {",
        "These example flags come from your camera pipeline and field layout.",
      ],
      [
        "  estimator.addVisionMeasurement(tagPose, captureSec);\n}",
        "Pass the robot pose in field coordinates and the synchronized exposure time.",
      ],
      [
        "Pose2d pose = estimator.getEstimatedPosition();",
        "Read the estimate after the delayed observation is incorporated.",
      ],
    ],
    question: "A frame arrives 100 ms late. Which time accompanies it?",
    answers: ["Synchronized capture time", "Arrival time", "Match end time"],
    correct: 0,
    why: "The estimator aligns the observation with the earlier robot state before accounting for later motion.",
    source: software + "advanced-controls/state-space/state-space-pose-estimators.html",
  },
];

export const trials = [
  {
    system: 1,
    title: "Bumper inspection",
    evidence: "The lower edge of backed padding is 4.15 in above the floor. The top edge is at 9.55 in.",
    answers: ["Accept the current height", "Lower the mounts by 2.6 in", "Raise the mounts by 1 in"],
    correct: 1,
    why: "The backed padding must cover the full band from 2.5 to 5.75 in.",
    fixed: "Padding spans 1.55–6.95 in. The zone is covered.",
  },
  {
    system: 2,
    title: "Network check",
    evidence:
      "Battery reads 12.4 V. The PDH responds, but all controllers beyond it have gone silent. Their power LEDs are on.",
    answers: ["Restore the open CAN pair after the PDH", "Replace the battery", "Change gyro orientation"],
    correct: 0,
    why: "Look for a shared signal fault after the last responding node.",
    fixed: "The CAN pair is continuous. All controllers respond.",
  },
  {
    system: 0,
    title: "Drive calibration",
    evidence:
      "The motor encoder records 27 rotations for four wheel turns. The robot code currently divides by 5.14.",
    answers: ["Keep 5.14:1", "Set 4:1", "Set 6.75:1"],
    correct: 2,
    why: "Divide motor rotations by wheel rotations to get the reduction.",
    fixed: "The encoder conversion now reports four wheel turns.",
  },
  {
    system: 5,
    title: "Vision alignment",
    evidence:
      "A centered test tag is visible. The mount is yawed 32° left of the forward axis. The configured transform assumes 0°.",
    answers: [
      "Increase the drive reduction",
      "Realign the mount with the configured axis",
      "Reset the battery monitor",
    ],
    correct: 1,
    why: "The camera frame must agree with the measured robot-to-camera transform.",
    fixed: "The tag is centered and the mount agrees with the transform.",
  },
];
