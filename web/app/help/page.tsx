import { Breadcrumb, TextLink } from "@/components/ui/Primitives";
import { glossary } from "@/data/glossary";
import { repo, versions } from "@/data/versions";
import { docs } from "@/data/types";
import styles from "../Utility.module.css";

const shortcuts = [
  ["Alt + Left or Right", "Move between unlocked lesson steps outside the editor."],
  ["Ctrl or Command + Enter", "Run the Java code in the editor."],
  ["Left or Right", "Resize the lab panes when the divider has focus."],
  ["Arrow keys", "Orbit the robot when the 3D view has focus."],
  ["Plus or minus", "Zoom in or out in the 3D view."],
  ["Escape", "Clear the selected robot part or exit full screen."],
];

const concepts = [
  ["Class", "Define the structure of a subsystem."],
  ["Constructor", "Configure a device when the subsystem starts."],
  ["Private field", "Store the state of a device."],
  ["Method", "Create a command for an action."],
  ["Inheritance", "Extend SubsystemBase."],
  ["Interface", "Describe behavior shared by multiple classes."],
  ["Loop", "Run the scheduler once each cycle."],
  ["Boolean supplier", "Provide a trigger condition."],
];

const reportUrl =
  repo + "/issues/new?title=Rookie%20Pit%20issue&body=Page%3A%0ASteps%3A%0AExpected%3A%0AObserved%3A";

const terms = Object.entries(glossary).sort(([a], [b]) => a.localeCompare(b, "en"));

const references = { shortcuts, concepts, terms };

function Reference({ name }: { name: keyof typeof references }) {
  return (
    <dl className={styles.reference}>
      {references[name].map(([term, description]) => (
        <div key={term} id={name === "terms" ? term : undefined}>
          <dt>{name === "shortcuts" ? <kbd>{term}</kbd> : term}</dt>
          <dd>{description}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Help() {
  return (
    <>
      <Breadcrumb items={[{ href: "/", label: "Home" }]} current="Help" />
      <h1>Help</h1>
      <nav className={styles.links + " resource-links"} aria-label="Help topics">
        <a href="#keyboard">Keyboard controls</a>
        <a href="#java">Java to FRC</a>
        <a href="#glossary">Glossary</a>
        <a href={reportUrl}>Report a problem</a>
      </nav>
      <div className={styles.columns}>
        <div className={styles.stack}>
          <section>
            <h2>Where should I start?</h2>
            <p>
              Choose your experience level on Home. The optional pre-test takes 20–25 minutes and helps you
              pick lessons. Start each lesson with the worked example and pass its checkpoint to finish.
            </p>
            <div className={styles.links + " resource-links"}>
              <TextLink variant="secondary" href="/learn">
                Open course
              </TextLink>
              <TextLink href="/settings">Settings &amp; data</TextLink>
            </div>
          </section>
          <section>
            <h2>How does Java run?</h2>
            <p>
              Your browser downloads a WebAssembly compiler on the first run. Keep the public{" "}
              <code>Solution</code> class and the supplied method signature. Write explicit imports.
            </p>
            <p>
              The Java {versions.java} exercises model selected WPILib {versions.web} methods. Hardware,
              native libraries and a live Driver Station are unavailable in the browser.
            </p>
            <div className={styles.links + " resource-links"}>
              <TextLink href="/download">Desktop download</TextLink>
              <a href={docs}>WPILib documentation</a>
            </div>
          </section>
          <section id="keyboard">
            <h2>Keyboard controls</h2>
            <Reference name="shortcuts" />
          </section>
          <section id="java">
            <h2>Java to FRC</h2>
            <Reference name="concepts" />
          </section>
        </div>
        <section id="glossary">
          <h2>Glossary</h2>
          <Reference name="terms" />
        </section>
      </div>
    </>
  );
}
