import { TextLink, CodeBlock } from "@/components/ui/Primitives";
import InspectionDiagram from "@/components/course/InspectionDiagram";
import inspection from "@/data/lessons/inspection";
import drive from "@/data/lessons/wheel-speed";
export default function Preview() {
  return (
    <article style={{ maxWidth: "var(--reading)", margin: "auto" }}>
      <h1>Lesson preview</h1>
      <p>Read-only · These examples won’t change your progress.</p>
      <h2>{inspection.title}</h2>
      <p>{inspection.concept}</p>
      <InspectionDiagram />
      <h2>{drive.title}</h2>
      <p>{drive.concept}</p>
      <CodeBlock>{drive.exercise.solution}</CodeBlock>
      <p>{drive.annotate}</p>
      <TextLink href="/" variant="primary">
        Return to Rookie Pit
      </TextLink>
    </article>
  );
}
