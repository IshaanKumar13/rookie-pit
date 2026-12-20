# 001 · Run Java in an isolated browser worker

Accepted for the static course.

The course needs to accept complete classes, expose compiler diagnostics, run offline from a locally served export and leave student source on the device. The previous JavaScript expression evaluator could only model a small set of return statements. A hosted compiler would receive student code and require a service. CheerpJ was considered as a JVM option. This project specifically needs an offline compiler and a small self-hosted runtime.

We use [teavm-javac](https://github.com/konsoletyper/teavm-javac), which combines an OpenJDK compiler with TeaVM. The build checks four files from the [upstream playground](https://teavm.org/playground/) against scripts/compiler.sha256. A dedicated worker compiles Solution.java, the grader and any necessary Java models into WebAssembly. The main thread terminates the worker after a run or 30 seconds. Recent browsers with WebAssembly GC are required. The first run downloads about 6.4 MiB before compression. CodeMirror 6 provides the editor, line numbers, syntax highlighting and diagnostic markers.

## Fidelity

The project targets Java 17 source for the web exercises. Desktop CI compiles each reference against WPILib 2026.2.2 with javac --release 17. Browser compilation uses the compiler's own class library, so Java 17 library coverage is incomplete. Use explicit imports. The class library does not provide native HAL, USB, live motor controllers or NetworkTables.

data/stubs.ts contains a limited Java implementation of the exercised signatures. The PID model uses a fixed sample period. Geometry and feedforward implement the operations used in the problems. Scheduling models requirements, run, cancel and cleanup with deterministic inputs. The controller binding model does not read physical buttons. Full command timing, disabled mode, hardware and physics are outside its scope. Pose estimation, path sampling and profile exercises isolate individual calculations. They do not run complete vendor or WPILib estimators.

The JVM checks use real math classes where available and a deterministic scheduler for tests that would require a native robot runtime. The independent six-file robot example compiles against the real library, and JUnit exercises its hardware-independent control rule. The desktop Swing simulator uses WPILib 2027.0.0-alpha-8 in a separate classpath. Its four GUI exercises remain separate from the included course source pack.

Static answers and initially hidden tests can be inspected by the learner. Timing out a worker bounds an ordinary runaway loop. This is a practice environment, unsuitable for trusted exams or hostile-code isolation.
