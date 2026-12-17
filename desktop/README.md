# Rookie Pit for Mac and Windows

Extract the entire ZIP. Install a [Java 25 JDK](https://adoptium.net/temurin/releases/?version=25) for your system or use the JDK from your WPILib 2027 installation. Open **Launch Rookie Pit.command** on macOS or **Launch Rookie Pit.cmd** on Windows. From a terminal in the extracted folder, the same command works on either platform when Java 25 is on PATH.

```text
java -jar RookiePit.jar
```

Start on **Drivetrain exercises**. Choose a right motor input to drive straight, then choose both motor inputs to turn in place. In the cutoff exercise, test the three stopping distances and see where the robot coasts. In **Code exercise**, run the starter and change the distance on the return line to stop between 1.90 m and 2.40 m. The Java & WPILib help page explains how to read the results. Reset robot clears the pose, trace, counters, and feedback and keeps your edit. F6 moves focus to the current page.

The desktop app runs offline. The optional links on the help page open in your browser. This package includes the Java simulator dependencies from WPILib **2027.0.0-alpha-8**, a preseason release. All four exercises use that drivetrain model. The guided exercises use the selected motor inputs or distance threshold. The code exercise compiles the learner's method using the JDK compiler and uses it to decide when to cut power.

## Practice from the course

The release ZIP includes exercises/ for the web lessons and labs. Use the four drivetrain activities in the graphical simulator separately. In each exercise folder, Goal.txt lists the cases, Starter.txt is the scaffold and Solution.java contains the worked answer. Copy the folder before replacing Solution.java with your attempt. From the copied folder run the following commands in a terminal with JDK 25 on the path.

```text
javac --release 17 -d classes -sourcepath . Solution.java Grade.java
java -cp classes Grade
```

Compare the numbered output with Goal.txt. The included edu/ sources model the same selected WPILib calls as the browser. The example/ directory contains a separate command-based robot walkthrough and its JUnit test. The build compiles this example against the course libraries in isolation from the simulator.

## Source

- `RookiePit.java` handles the interface and dispatches compilation and simulation to a background worker.
- `LessonCompiler.java` checks the supported method body and compiles it in memory.
- `Practice.java` and `DriveSubsystem.java` run the command and WPILib drivetrain.
- `FieldView.java` projects the original mesh, renders the field, and draws the recorded path.

From a Git checkout in desktop/ after the dependency build, create a `build` directory and run these commands with the Java 25 JDK. Use the classpath command for your platform.

```text
javac -cp "lib/*" -d build src/*.java
java -cp "build:resources:lib/*" RookiePit
```

On Windows, use:

```bat
javac -cp "lib/*" -sourcepath src -d build src\RookiePit.java
java -cp "build;resources;lib/*" RookiePit
```

See `licenses/` for the bundled library licenses.
