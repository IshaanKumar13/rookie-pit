import { useCourse } from "../Shell";
import { Accordion, Table, ProgressBar } from "../ui/Primitives";
import { skills } from "@/data/types";
import { score } from "@/data/progress";
import styles from "./Comparison.module.css";

export default function Comparison() {
  const { p } = useCourse();
  const firstPre = p.history.find((h) => h.test === "pre");
  const firstPost = p.history.find((h) => h.test === "post");
  const rows = skills.map((skill) => {
    const result = (attempt: typeof firstPre) => {
      const answers = attempt?.answers.filter((a) => a.skill === skill);
      return answers?.length ? score(answers) : null;
    };
    const pre = result(firstPre),
      post = result(firstPost);
    const delta = pre !== null && post !== null ? post - pre : 0;
    return { skill, pre, post, delta };
  });
  const best = [...rows].sort((a, b) => b.delta - a.delta)[0];
  const weak = [...rows].sort((a, b) => (a.post ?? 0) - (b.post ?? 0) || (a.pre ?? 0) - (b.pre ?? 0))[0];
  return (
    <section className={styles.comparison}>
      <h2>Skill comparison</h2>
      <p>
        Scores come from your first attempt at each test. A dash means the score or gain is unavailable.
      </p>
      <Table className={styles.scores} aria-label="First test scores by skill">
        <thead>
          <tr>
            <th scope="col">Skill</th>
            <th scope="col">Pre-test</th>
            <th scope="col">Post-test</th>
            <th scope="col">Gain</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ skill, pre, post, delta }) => (
            <tr key={skill}>
              <th scope="row">{skill}</th>
              {[pre, post].map((value, i) => (
                <td key={i}>
                  {value === null ? "—" : value + "%"}
                  {value === null ? (
                    <span aria-hidden="true" className={styles.emptyBar} />
                  ) : (
                    <ProgressBar label={skill + (i ? " post-test" : " pre-test")} value={value} />
                  )}
                </td>
              ))}
              <td>{pre !== null && post !== null && pre < 100 ? (delta / (100 - pre)).toFixed(2) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      {weak.pre !== null && (
        <p>
          {best.delta > 0 && "You improved most in " + best.skill + ". "}
          Review {weak.skill} next.
        </p>
      )}
      <p className={styles.note}>
        Normalized gain divides your score change by the points you could still earn after the pre-test. A
        perfect pre-test score leaves no room for gain.
      </p>
      <Accordion heading="How to interpret the scores" className={styles.explanation}>
        <p>
          Each form samples just two questions per skill. These are practice estimates from a small,
          unnormed bank. Form difficulty has not been calibrated. Scores cannot certify robot safety or
          competition readiness.
        </p>
      </Accordion>
    </section>
  );
}
