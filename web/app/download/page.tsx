import { base, versions } from "@/data/versions";
export default function Download() {
  const file = base + "/desktop/Rookie-Pit.zip";
  return (
    <section className="sheet narrow">
      <h1>Desktop download</h1>
      <p>
        The optional offline simulator runs four drivetrain exercises with WPILib {versions.desktop}, a
        preseason build. The included Java source exercises use the web course’s {versions.web} teaching
        subset.
      </p>
      <p>
        Install JDK {versions.desktopJava} and make sure java and javac are on your PATH. Extract the entire
        ZIP.
      </p>
      <div className="row">
        <a className="btn primary" href={file} download>
          Download ZIP
        </a>
        <a href={file + ".sha256"}>SHA-256 checksum</a>
      </div>
      <h2>Windows</h2>
      <p>
        Compare the hash with <code>Get-FileHash Rookie-Pit.zip</code>. Open Launch Rookie Pit.cmd.
      </p>
      <h2>macOS</h2>
      <p>
        Compare <code>shasum -a 256 Rookie-Pit.zip</code>. Open Launch Rookie Pit.command or run{" "}
        <code>java -jar RookiePit.jar</code> from the extracted folder.
      </p>
    </section>
  );
}
