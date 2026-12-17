import Link from "next/link";
import { glossary } from "@/data/glossary";
import { repo, versions } from "@/data/versions";
import { docs } from "@/data/types";
export default function Help() {
  return (
    <div className="medium">
      <h1>Help</h1>
      <div className="sheet">
        <h2>Where should I start?</h2>
        <p>
          Choose your experience on Home and take the pre-test. Allow 20–25 minutes. Start each lesson with
          the worked example and finish by passing its checkpoint.
        </p>
        <Link href="/learn">Open course</Link>
        <h2>How does Java run?</h2>
        <p>
          A WebAssembly compiler runs in your browser. Use a public Solution class, explicit imports and the
          supplied signature. The first run downloads the compiler. Selected WPILib {versions.web} methods
          are modeled in Java. Hardware, native libraries and a live Driver Station are unavailable.
        </p>
        <Link href="/download">Desktop alternative</Link>
        <h2>Keyboard controls</h2>
        <p>
          Alt + left or right changes lesson step. Ctrl or Command + Enter runs Java. Use the arrow keys on
          the divider to resize. In the robot view use arrows to orbit, + or − to zoom and Escape to
          deselect.
        </p>
        <h2>Java to FRC cheat sheet</h2>
        <p>
          Class → subsystem blueprint. Constructor → configure one device. Private field → its state. Method
          → command factory. Inheritance → extend SubsystemBase. Interface → shared behavior. Loop →
          scheduler cycles. Boolean supplier → trigger condition.
        </p>
        <a href={docs}>WPILib documentation</a>
      </div>
      <section className="sheet">
        <h2>Glossary</h2>
        {Object.entries(glossary).map(([term, def]) => (
          <p key={term} id={term}>
            <b>{term}</b> — {def}
          </p>
        ))}
      </section>
      <div className="row">
        <Link href="/settings">Settings &amp; data</Link>
        <a
          href={
            repo +
            "/issues/new?title=Rookie%20Pit%20issue&body=Page%3A%0ASteps%3A%0AExpected%3A%0AObserved%3A"
          }
        >
          Report a problem
        </a>
      </div>
    </div>
  );
}
