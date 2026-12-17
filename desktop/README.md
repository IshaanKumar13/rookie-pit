# Rookie Pit for Mac and Windows

Extract the entire ZIP. Install a [Java 25 JDK](https://adoptium.net/temurin/releases/?version=25) for your system or use the JDK from your WPILib 2027 installation. Open **Launch Rookie Pit.command** on macOS or **Launch Rookie Pit.cmd** on Windows. From a terminal in the extracted folder, the same command works on either platform when Java 25 is on PATH.

```text
java -jar RookiePit.jar
```

Start on **Drivetrain exercises**. Choose a right motor input to drive straight, then choose both motor inputs to turn in place. In the cutoff exercise, test the three stopping distances and see where the robot coasts. In **Code exercise**, run the starter and change the distance on the return line to stop between 1.90 m and 2.40 m. The Java & WPILib help page explains how to read the results. Reset robot clears the pose, trace, counters, and feedback and keeps your edit. F6 moves focus to the current page.

The desktop app runs offline. The optional links on the help page open in your browser. This package includes the Java simulator dependencies from WPILib **2027.0.0-alpha-8**, a preseason release. All four exercises use that drivetrain model. The guided exercises use the selected motor inputs or distance threshold. The code exercise compiles the learner's method using the JDK compiler and uses it to decide when to cut power.

## Source

- `RookiePit.java` handles the interface and dispatches compilation and simulation to a background worker.
- `LessonCompiler.java` checks the supported method body and compiles it in memory.
- `Practice.java` and `DriveSubsystem.java` run the command and WPILib drivetrain.
- `FieldView.java` projects the original mesh, renders the field, and draws the recorded path.

The ZIP contains the compiled app. To run from source in the extracted folder, create a `build` directory and run these commands with the Java 25 JDK. Use the classpath command for your platform.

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
