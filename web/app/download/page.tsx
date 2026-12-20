import { Breadcrumb, Card, CodeBlock } from "@/components/ui/Primitives";
import { base, versions } from "@/data/versions";
import styles from "../Utility.module.css";

const file = base + "/desktop/Rookie-Pit.zip";
const platforms = [
  {
    name: "Windows",
    terminal: "PowerShell",
    checksum: "Get-FileHash Rookie-Pit.zip -Algorithm SHA256",
    launcher: "Launch Rookie Pit.cmd",
  },
  {
    name: "macOS",
    terminal: "Terminal",
    checksum: "shasum -a 256 Rookie-Pit.zip",
    launcher: "Launch Rookie Pit.command",
  },
];

export default function Download() {
  return (
    <>
      <Breadcrumb
        items={[
          { href: "/", label: "Home" },
          { href: "/help", label: "Help" },
        ]}
        current="Desktop download"
      />
      <h1>Desktop download</h1>
      <p className="lead">Run four drivetrain exercises offline on Windows or macOS with the same ZIP.</p>
      <p>
        Install JDK {versions.desktopJava} and check that <code>java</code> and <code>javac</code> are on your
        PATH. You can also use the JDK included with WPILib 2027.
      </p>
      <div className={styles.links}>
        <a className="btn primary" href={file} download>
          Download ZIP
        </a>
        <a href={file + ".sha256"}>SHA-256 checksum</a>
      </div>
      <div className={styles.columns}>
        {platforms.map(({ name, terminal, checksum, launcher }) => (
          <Card key={name}>
            <h2>{name}</h2>
            <p>Open {terminal} in the folder containing the ZIP and run this command.</p>
            <CodeBlock plain>{checksum}</CodeBlock>
            <p>
              Compare the result with the SHA-256 checksum above. If they match, extract the entire ZIP and
              open <code>{launcher}</code> in the extracted folder.
            </p>
          </Card>
        ))}
      </div>
      <section className={styles.section}>
        <h2>If the launcher closes</h2>
        <p>
          In the extracted folder, run <code>java -version</code> and <code>javac -version</code>. Both should
          show version {versions.desktopJava}. Then run <code>java -jar RookiePit.jar</code> in the same
          terminal to see any errors.
        </p>
        <h2>Which WPILib version does it use?</h2>
        <p>
          The simulator uses WPILib {versions.desktop}, a preseason release. The separate Java exercises in
          the ZIP use the same WPILib {versions.web} teaching subset as the web course.
        </p>
      </section>
    </>
  );
}
