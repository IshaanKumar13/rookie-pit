import { Breadcrumb, TextLink } from "@/components/ui/Primitives";
import styles from "./Utility.module.css";

export default function Missing() {
  return (
    <>
      <Breadcrumb items={[{ href: "/", label: "Home" }]} current="404" />
      <h1>Page not found</h1>
      <p className="lead">Check the address or search for the lesson, lab or term you need.</p>
      <div className={styles.links}>
        <TextLink variant="primary" href="/learn">
          Open course
        </TextLink>
        <TextLink variant="secondary" href="/">
          Return home
        </TextLink>
      </div>
    </>
  );
}
