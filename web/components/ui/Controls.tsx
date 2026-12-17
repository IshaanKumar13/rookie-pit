"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";

export function Dialog(props: ComponentProps<"dialog">) {
  return <dialog {...props} />;
}

export function Toast({ children }: { children: ReactNode }) {
  return (
    <div role="status" aria-atomic="true" className="toast">
      {children}
    </div>
  );
}

type Tab = { label: string; panel: ReactNode };
export function Tabs({ label, tabs }: { label: string; tabs: readonly Tab[] }) {
  const id = useId();
  const [active, select] = useState(0);
  function move(index: number) {
    const next = (index + tabs.length) % tabs.length;
    select(next);
    document.getElementById(id + "-tab-" + next)?.focus();
  }
  return (
    <>
      <div role="tablist" aria-label={label} className="tabs">
        {tabs.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={id + "-tab-" + i}
            aria-selected={active === i}
            aria-controls={id + "-panel-" + i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(event) => {
              const target: Record<string, number> = {
                ArrowLeft: i - 1,
                ArrowRight: i + 1,
                Home: 0,
                End: tabs.length - 1,
              };
              if (Object.hasOwn(target, event.key)) {
                event.preventDefault();
                move(target[event.key]);
              }
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {tabs.map(({ label, panel }, i) => (
        <div
          key={label}
          role="tabpanel"
          id={id + "-panel-" + i}
          tabIndex={0}
          aria-labelledby={id + "-tab-" + i}
          hidden={active !== i}
        >
          {panel}
        </div>
      ))}
    </>
  );
}
