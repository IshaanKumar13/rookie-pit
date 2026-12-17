export const glossary: Record<string, string> = {
  roboRIO: "The main robot computer that runs your Java project.",
  PDH: "Power Distribution Hub. It distributes battery power to protected branches.",
  CAN: "Controller Area Network. Devices share messages over a pair of wires.",
  "duty cycle":
    "The fraction of a switching period that power is on. A signed motor request also indicates direction.",
  PWM: "Pulse width modulation. Varying pulse width sends a control signal.",
  WPILib: "Libraries for writing and simulating FIRST Robotics Competition robot programs.",
  PID: "Proportional, integral and derivative feedback. The controller corrects the difference between a goal and a measurement.",
  swerve: "A drivetrain whose wheel modules steer and drive independently.",
  feedforward: "A prediction of the output needed to move, based on a model.",
  odometry: "Estimating position from motion measurements over time.",
  command: "An action with a lifecycle managed by the scheduler.",
  subsystem: "A unit of robot hardware and behavior that commands can require.",
  encoder: "A sensor that measures rotation or travel.",
  AprilTag: "A printed marker with an ID and known geometry that a camera can locate.",
};
