import { type Exercise, type Skill, cases, java } from "./types";
export function exercise(
  id: string,
  title: string,
  skill: Skill,
  goal: string,
  params: string,
  units: string,
  body: string,
  bug: string,
  rows: [string, number][],
  hint: string,
  diagnostic: string,
  source = [java],
  imports = "",
  members = "",
  method = "solve",
  returnsBoolean = false,
): Exercise {
  const signature =
    "public static " + (returnsBoolean ? "boolean " : "double ") + method + "(" + params + ")";
  // Put the learner's method before the supplied helpers in the longer command labs.
  const methodFirst = id === "collect" || id === "jam";
  const wrap = (s: string) =>
    [
      imports,
      "public class Solution {",
      !methodFirst && members,
      "  " + signature + " {",
      ...s.split("\n").map((line) => "    " + line),
      "  }",
      methodFirst && "\n" + members,
      "}",
    ]
      .filter(Boolean)
      .join("\n");
  return {
    id,
    title,
    skill,
    goal,
    params: units.split("|").filter(Boolean),
    signature,
    method,
    returnsBoolean,
    tests: cases(rows),
    solution: wrap(body),
    starter: wrap(
      "// TODO: use the inputs to implement this method.\nreturn " + (returnsBoolean ? "false" : "0") + ";",
    ),
    broken: wrap(bug),
    hints: [hint, diagnostic],
    diagnostic,
    source,
  };
}
// Pilot IDs retain their original positions for localStorage migration. All constants here describe simulated cases.
type Difficulty = "Beginner" | "Intermediate" | "Advanced";
// Estimates include reading the prompt and debugging boundary cases on a first attempt.
function lab(difficulty: Difficulty, minutes: number, ...args: Parameters<typeof exercise>) {
  return { ...exercise(...args), difficulty, minutes };
}
// One scheduler tick represents the sensor snapshot supplied by each test.
const commandImports = `import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;`;
const intakeMembers = `  private static class Intake extends SubsystemBase {
    private double duty;

    Command runAt(double request) {
      return runEnd(() -> duty = request, () -> duty = 0.0);
    }

    double read() {
      return duty;
    }
  }

  private static final Intake intake = new Intake();

  private static double sample(Command command) {
    CommandScheduler scheduler = CommandScheduler.getInstance();
    scheduler.schedule(command);
    scheduler.run();
    double duty = intake.read();
    command.cancel();
    return duty;
  }
`;
export const labs = [
  lab(
    "Beginner",
    5,
    "match",
    "Match wheel power",
    "Java",
    "Return the right wheel duty cycle for straight travel, including reverse. Mirrored motors often need one side inverted in the motor controller setup. Here that setup is already done. Positive power means forward on both sides, so don’t invert the request a second time.",
    "double left",
    "left · duty cycle from −1 to 1",
    "return left;",
    "return -left;",
    [
      ["0.40", 0.4],
      ["0", 0],
      ["-0.25", -0.25],
    ],
    "Check the direction first.",
    "Equal inputs give equal forward wheel speeds.",
  ),
  lab(
    "Beginner",
    5,
    "turn",
    "Turn clockwise",
    "Motion",
    "Return the opposite of left power for a pivot.",
    "double left",
    "left · duty cycle",
    "return -left;",
    "return left;",
    [
      ["0.4", -0.4],
      ["0", 0],
      ["-0.7", 0.7],
    ],
    "Think about signs.",
    "Negate the input, including reverse inputs.",
  ),
  lab(
    "Intermediate",
    12,
    "drift",
    "Fix a drifting drive",
    "Control",
    "The right drivetrain delivers 80% of its command. Recover the requested wheel output in forward and reverse, stopping at zero. Limit the final duty cycle to the controller range even when a request exceeds it. Compare the first two cases before editing.",
    "double request",
    "request · signed wheel duty, nominally −1 to 1",
    "double command = request / 0.8;\nreturn Math.max(-1.0, Math.min(1.0, command));",
    "return request * 0.8;",
    [
      ["0.4", 0.5],
      ["-0.4", -0.5],
      ["0", 0],
      ["0.8", 1],
      ["-0.8", -1],
      ["1", 1],
      ["-1", -1],
      ["1.3", 1],
      ["-1.3", -1],
      ["0.16", 0.2],
    ],
    "At half power, the wheel produces 0.4. Which direction should the correction go?",
    "Divide the request by 0.8, then clamp both ends of the range.",
  ),
  lab(
    "Beginner",
    7,
    "coast",
    "Account for coasting",
    "Motion",
    "Return the cutoff distance if the simulated chassis rolls 0.14 m after power stops.",
    "double target",
    "target · m",
    "return target - 0.14;",
    "return target + 0.14;",
    [
      ["2", 1.86],
      ["1", 0.86],
      ["3", 2.86],
    ],
    "The wheels continue moving.",
    "Cut power before reaching the target.",
  ),
  lab(
    "Beginner",
    6,
    "boundary",
    "Stop at the boundary",
    "Java",
    "Return 1 when the encoder has reached 1.90 m or farther. Otherwise return 0.",
    "double distance",
    "distance · m",
    "return distance >= 1.90 ? 1 : 0;",
    "return distance > 1.90 ? 1 : 0;",
    [
      ["1.89", 0],
      ["1.90", 1],
      ["2.2", 1],
    ],
    "Consider an exact reading.",
    "Include equality at the boundary.",
  ),
  lab(
    "Intermediate",
    10,
    "park",
    "Park at any target",
    "Motion",
    "Predict the final distance. Return 1 to stop when the robot would reach or pass the target, else 0.",
    "double distance, double target, double coast",
    "distance · m|target · m|coast · m",
    "return distance + coast >= target ? 1 : 0;",
    "return distance >= target ? 1 : 0;",
    [
      ["1,2,0.3", 0],
      ["1.75,2,0.25", 1],
      ["3,2,0", 1],
    ],
    "Use all three inputs.",
    "Add coasting travel to measured travel.",
  ),
  lab(
    "Intermediate",
    12,
    "collect",
    "Collect one ball",
    "Commands",
    "Use intake.runAt(duty) to create a command. Pass that command to sample to run one scheduler tick and read the output. Collect at 0.6 only when enabled and the beam is clear. Send zero otherwise.",
    "boolean enabled, boolean blocked",
    "enabled · intake allowed to run|blocked · true when a ball interrupts the beam",
    `double duty = enabled && !blocked ? 0.6 : 0.0;
Command collect = intake.runAt(duty);
return sample(collect);`,
    "return sample(intake.runAt(blocked ? 0.0 : 0.6));",
    [
      ["true, false", 0.6],
      ["true, true", 0],
      ["false, false", 0],
      ["false, true", 0],
    ],
    "Trace the enabled row with a clear beam. Which condition changes when a ball enters?",
    "Pass an intake command to sample for every case. Either a disabled intake or a blocked beam must stop it.",
    [java],
    commandImports,
    intakeMembers,
  ),
  lab(
    "Intermediate",
    9,
    "feed",
    "Protect the conveyor",
    "Commands",
    "Return 1 only when enabled, loaded and the exit is clear. Otherwise return 0.",
    "boolean loaded, boolean clear, boolean enabled",
    "loaded · beam state|clear · exit state|enabled · robot state",
    "return loaded && clear && enabled ? 1 : 0;",
    "return loaded && clear ? 1 : 0;",
    [
      ["true,true,false", 0],
      ["true,true,true", 1],
      ["true,false,true", 0],
      ["false,true,true", 0],
      ["false,false,false", 0],
      ["true,false,false", 0],
      ["false,true,false", 0],
      ["false,false,true", 0],
    ],
    "All conditions must hold.",
    "Use conjunction. Never omit the enable check.",
  ),
  lab(
    "Advanced",
    15,
    "jam",
    "Clear a jam",
    "Commands",
    "Create a command with intake.runAt(duty) and return sample(command) for one cycle. A disabled intake always stops. If enabled, reverse a jam at −0.3 even with a full conveyor. Otherwise stop when full and collect at 0.6 when clear.",
    "boolean enabled, boolean jam, boolean full",
    "enabled · intake allowed to run|jam · roller stall detected|full · conveyor beam blocked",
    `double duty = 0.0;
if (enabled) {
  if (jam) {
    duty = -0.3;
  } else if (!full) {
    duty = 0.6;
  }
}
Command action = intake.runAt(duty);
return sample(action);`,
    "return sample(intake.runAt(jam ? -0.3 : 0.6));",
    [
      ["false, true, true", 0],
      ["true, true, true", -0.3],
      ["true, false, false", 0.6],
      ["true, false, true", 0],
      ["false, false, false", 0],
      ["false, true, false", 0],
      ["false, false, true", 0],
      ["true, true, false", -0.3],
    ],
    "Group the eight cases by whether the intake is enabled.",
    "Check enabled first. For an enabled intake, a jam takes priority over a full conveyor.",
    [java],
    commandImports,
    intakeMembers,
  ),
  lab(
    "Intermediate",
    12,
    "speed",
    "Check wheel speed",
    "Control",
    "Return 1 when loaded and within 100 rpm of the setpoint, otherwise 0.",
    "boolean loaded, double rpm, double target",
    "loaded · piece present|rpm · rev/min|target · rev/min",
    "return loaded && Math.abs(rpm-target)<=100 ? 1 : 0;",
    "return rpm>target ? 1 : 0;",
    [
      ["true,2900,3000", 1],
      ["false,3000,3000", 0],
      ["true,3101,3000", 0],
      ["true,3100,3000", 1],
    ],
    "Use distance from the setpoint.",
    "The acceptable interval includes both ends.",
  ),
  lab(
    "Advanced",
    16,
    "action",
    "Choose the next action",
    "Commands",
    "Drive (1) below 2 m, then collect (2) until loaded, then wait (0) until ready to score (3).",
    "double m, boolean loaded, boolean ready",
    "m · distance in meters|loaded · occupied|ready · at speed",
    "if(m<2) return 1;\nif(!loaded) return 2;\nreturn ready?3:0;",
    "return ready?3:1;",
    [
      ["0,false,true", 1],
      ["2,false,false", 2],
      ["2,true,false", 0],
      ["3,true,true", 3],
    ],
    "Use early returns.",
    "Distance has priority over scoring readiness.",
  ),
  lab(
    "Advanced",
    20,
    "auto",
    "One-ball autonomous",
    "Commands",
    "Use the previous action rules. Stop (0) when scored or at the simulated 15 s timeout. Drive (1) below 2 m, collect (2) if empty, then score (3) when ready or wait (0).",
    "double t, double m, boolean loaded, boolean ready, boolean scored",
    "t · elapsed seconds|m · meters|loaded · occupied|ready · at speed|scored · complete",
    "if(scored || t>=15) return 0;\nif(m<2) return 1;\nif(!loaded) return 2;\nreturn ready?3:0;",
    "return scored?0:1;",
    [
      ["0,0,false,false,false", 1],
      ["4,2,false,true,false", 2],
      ["6,2,true,true,false", 3],
      ["15,0,false,false,false", 0],
      ["8,3,true,true,true", 0],
    ],
    "Handle termination first.",
    "The timeout applies in every state.",
  ),
];
