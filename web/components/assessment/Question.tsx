import dynamic from "next/dynamic";
import { Check } from "lucide-react";
import type { Item } from "@/data/bank";
import { Button, CodeBlock, Skeleton } from "../ui/Primitives";
import type { Response } from "./attempt";
import styles from "./Assessment.module.css";

const Java = dynamic(() => import("../course/Java"), {
  ssr: false,
  loading: () => <Skeleton label="Loading Java editor" />,
});

type Props = { item: Item; row: Response; change: (patch: Partial<Response>) => void };
export default function Question({ item, row, change }: Props) {
  const { choice, confidence } = row;
  const { type, options, code } = item;
  const unknown = choice === "unknown";
  const choices = choice && !unknown ? choice.split(",") : [];
  function choose(id: string) {
    if (type === "order") change({ choice: [...choices, id].join(",") });
    else if (type === "multi")
      change({
        choice: (choices.includes(id) ? choices.filter((x) => x !== id) : [...choices, id])
          .sort()
          .join(","),
      });
    else change({ choice: id });
  }
  return (
    <>
      <h2 id="prompt" tabIndex={-1}>
        {item.stem}
      </h2>
      {type === "diagram" ? (
        <div className={styles.diagram}>
          {code
            ?.split("|")
            .map((k) => (k === "?" ? "[ " + (options[Number(choice || -1)] || "?") + " ]" : k))
            .join(" → ")}
        </div>
      ) : (
        code && <CodeBlock>{code}</CodeBlock>
      )}
      {type === "write" && (
        <>
          <Java
            assessment
            ex={item.exercise!}
            initialCode={row.code}
            onCodeChange={(code) => change({ code })}
            onResult={(pass, finished) => change({ choice: finished ? (pass ? "pass" : "fail") : "" })}
          />
          {(choice === "pass" || choice === "fail") && (
            <p role="status">Recorded for review · {choice === "pass" ? "Passed" : "Failed"}</p>
          )}
        </>
      )}
      {(type === "number" || type === "read") && (
        <label className={styles.number}>
          Numeric answer
          <input
            type="number"
            step="any"
            value={unknown ? "" : choice}
            onChange={(e) => change({ choice: e.target.value })}
          />
        </label>
      )}
      {options.length > 0 && (
        <div className={styles.options} role="group" aria-labelledby="prompt">
          {options.map((text, i) => {
            const rank = choices.indexOf(String(i));
            const selected = rank !== -1;
            return (
              <button
                type="button"
                key={i}
                aria-pressed={selected}
                disabled={type === "order" && selected}
                onClick={() => choose(String(i))}
              >
                <span
                  className={styles.marker}
                  data-square={type === "multi" || type === "order"}
                  aria-hidden="true"
                >
                  {selected && (type === "order" ? rank + 1 : <Check size={16} strokeWidth={1.5} />)}
                </span>
                {type === "bug" ? (
                  <code>
                    {i + 1}. {text}
                  </code>
                ) : (
                  text
                )}
              </button>
            );
          })}
        </div>
      )}
      {type === "order" && (
        <div className={styles.order}>
          <p role="status">
            {choices.length ? choices.map((i) => options[+i]).join(" → ") : "Select each step in order."}
          </p>
          <Button disabled={!choices.length} onClick={() => change({ choice: "" })}>
            Reset order
          </Button>
        </div>
      )}
      <Button
        className={styles.unknown}
        aria-pressed={unknown}
        onClick={() => change({ choice: unknown ? "" : "unknown" })}
      >
        I don’t know
      </Button>
      <fieldset className={styles.confidence}>
        <legend>Confidence</legend>
        <div>
          <span>Guessing</span>
          {[1, 2, 3, 4].map((v) => (
            <Button key={v} aria-pressed={confidence === v} onClick={() => change({ confidence: v })}>
              {v}
            </Button>
          ))}
          <span>Certain</span>
        </div>
      </fieldset>
    </>
  );
}
