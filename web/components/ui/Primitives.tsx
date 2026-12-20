import Link from "next/link";
import { duration } from "../course/duration";
import { Fragment, type ComponentProps, type ReactNode } from "react";

type Content = { children: ReactNode };
type Variant = "primary" | "secondary" | "tertiary" | "destructive";
const classes = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ");

export function Button({
  variant = "secondary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type="button" className={classes("btn", variant, className)} {...props} />;
}

export function TextLink({
  variant,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={classes(variant && "btn", variant, className)} {...props} />;
}

export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={classes("sheet", className)} {...props} />;
}

export function Chip({ children }: Content) {
  return <span className="chip">{children}</span>;
}

export function ProgressBar({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  return <progress aria-label={label} value={value} max={max} />;
}

// Only the lesson bar uses a ring. Keep the count readable without the graphic.
export function ProgressRing({ completed, total }: { completed: number; total: number }) {
  return (
    <span className="lesson-count">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill="none" stroke="var(--strong)" strokeWidth="2" />
        <circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          pathLength="1"
          transform="rotate(-90 10 10)"
          strokeDasharray={(total ? completed / total : 0) + " 1"}
        />
      </svg>
      {completed} of {total} core complete
    </span>
  );
}

type Course = {
  href: string;
  title: string;
  thumbnail: string;
  description: string;
  level?: string;
  lessons: number;
  minutes: number;
  completed: number;
};
export function CourseCard({
  href,
  title,
  thumbnail,
  description,
  level,
  lessons,
  minutes,
  completed,
}: Course) {
  return (
    <TextLink href={href} prefetch={false} className="sheet track">
      <img
        src={thumbnail}
        alt={
          thumbnail.includes("mechanical")
            ? "Intake rollers on a supported hex shaft"
            : thumbnail.includes("electrical")
              ? "Power distribution hub, radio and control wiring"
              : thumbnail.includes("java")
                ? "Two independently driven scoring rollers"
                : "Blue bumper and perimeter frame"
        }
        fetchPriority="low"
      />
      {level && <Chip>{level}</Chip>}
      <h3>{title}</h3>
      <span>{description}</span>
      <small>
        {completed} of {lessons} lessons · {duration(minutes)}
      </small>
      <ProgressBar label={title} value={completed} max={lessons} />
    </TextLink>
  );
}

export function Accordion({
  heading,
  children,
  ...props
}: ComponentProps<"details"> & { heading: ReactNode }) {
  return (
    <details {...props}>
      <summary>{heading}</summary>
      {children}
    </details>
  );
}
export function Breadcrumb({
  items,
  current,
}: {
  items: { label: string; href: string }[];
  current: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb">
      {items.map(({ href, label }) => (
        <Fragment key={href}>
          <TextLink href={href}>{label}</TextLink>
          <span aria-hidden="true">/</span>
        </Fragment>
      ))}
      <span aria-current="page">{current}</span>
    </nav>
  );
}
export function Banner({ children, tone }: Content & { tone?: "error" | "success" | "warning" }) {
  return (
    <div className={classes("note", tone)} role={tone === "error" ? "alert" : undefined}>
      {children}
    </div>
  );
}
export function Table({ children, ...props }: ComponentProps<"table">) {
  return <table {...props}>{children}</table>;
}
// Tokenize display text only. Keep the interactive editor out of the reading bundle.
const javaTokens =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@\w+|\b(?:public|private|protected|class|final|static|extends|void|double|boolean|int|long|return|while|for|break|import|package|new|throw|this|if|else|true|false|null|case|default|switch|try|catch|super|enum|implements|interface|var)\b|\b[A-Z][\w$]*\b|\b\d+(?:\.\d+)?(?:[eE][-+]?\d+)?\b)/g;
export function CodeBlock({ children, plain = false }: Content & { plain?: boolean }) {
  return (
    <pre tabIndex={0} className="code-sample">
      <code>
        {!plain && typeof children === "string"
          ? children.split(javaTokens).map((part, index) => {
              if (index % 2 === 0) return part;
              const token = part.startsWith("/")
                ? "comment"
                : /^['"]/.test(part)
                  ? "literal"
                  : /^[A-Z@]/.test(part)
                    ? "type"
                    : /^\d/.test(part)
                      ? "number"
                      : "keyword";
              return (
                <span key={index} data-token={token}>
                  {part}
                </span>
              );
            })
          : children}
      </code>
    </pre>
  );
}
export function EmptyState({ title, children }: Content & { title: string }) {
  return (
    <Card>
      <h2>{title}</h2>
      {children}
    </Card>
  );
}
export function Skeleton({ label }: { label: string }) {
  return (
    <div className="skeleton" role="status">
      <span className="sr">{label}</span>
    </div>
  );
}
