import { useEffect, useRef, useState } from "react";
import { studio } from "../three/studio";
import { initial } from "@/data/simulation";
import { systems } from "@/data/systems";
import { Button, TextLink } from "../ui/Primitives";
import styles from "./Player.module.css";

export default function PartView({ part }: { part: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [focus, select] = useState(part);
  const [reset, resetView] = useState(0);
  const [unavailable, fail] = useState(false);
  const view = useRef<ReturnType<typeof studio>>(undefined);
  useEffect(() => {
    const instance = studio(host.current!, { ...initial, focus: part }, select);
    view.current = instance;
    if (!instance) fail(true);
    return () => instance?.dispose();
  }, [part]);
  useEffect(() => {
    view.current?.refresh({ ...initial, focus, reset });
  }, [focus, reset]);
  return (
    <div className={styles.model}>
      <div ref={host} className={styles.stage} hidden={unavailable} />
      {unavailable ? (
        <p>WebGL 2 is unavailable. You can still complete this lesson.</p>
      ) : (
        <div className="between">
          <strong role="status">{systems[focus]?.name ?? "Full robot"}</strong>
          <Button
            onClick={() => {
              select(part);
              resetView(reset + 1);
            }}
          >
            Reset view
          </Button>
        </div>
      )}
      <TextLink href={"/explorer/?part=" + part}>Open robot explorer</TextLink>
    </div>
  );
}
