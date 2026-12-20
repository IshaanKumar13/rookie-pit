"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Search as Magnifier, X } from "lucide-react";
import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { glossary } from "@/data/glossary";
import { pathFor } from "@/data/types";
import { Dialog } from "./ui/Controls";
import styles from "./Shell.module.css";

const placeholder = "Search lessons, labs and WPILib terms";
const groups = ["Lessons", "Labs", "Glossary"] as const;
type Group = (typeof groups)[number];

function entry(group: Group, title: string, href: string, detail: string) {
  return { group, title, href, terms: (title + " " + detail).toLowerCase() };
}

// Keep method and class names searchable without exposing solutions in the result rows.
const index = [
  ...lessons.map((l) =>
    entry("Lessons", l.title, pathFor(l), [l.goal, l.concept, l.exercise?.starter].join(" ")),
  ),
  ...labs.map((l) => entry("Labs", l.title, "/lab/" + l.id, l.goal + " " + l.signature)),
  ...Object.entries(glossary).map(([term, description]) =>
    entry("Glossary", term, "/help/#" + encodeURIComponent(term), description),
  ),
];

function resultsFor(query: string) {
  const normalized = query.trim().toLowerCase();
  const words = normalized.split(/\s+/);
  // An exact term such as CAN should lead to its definition before related lessons.
  const first = index.find((item) => item.title.toLowerCase() === normalized)?.group;
  const ordered = first ? [first, ...groups.filter((g) => g !== first)] : groups;
  return ordered.flatMap((group) => {
    const matches = index.filter(
      (item) => item.group === group && words.every((w) => item.terms.includes(w)),
    );
    if (!normalized) return matches.slice(0, 3);
    const priority = (item: (typeof matches)[number]) =>
      item.title.toLowerCase() === normalized ? 2 : Number(item.title.toLowerCase().includes(normalized));
    return matches.sort((a, b) => priority(b) - priority(a));
  });
}

function SearchField({ dismiss }: { dismiss?: () => void }) {
  const router = useRouter();
  const field = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const entries = open ? resultsFor(query) : [];
  const optionId = (position: number) => listId + "-" + position;
  const expanded = open && entries.length > 0;

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function choose(href: string) {
    close();
    setQuery("");
    dismiss?.();
    router.push(href);
  }

  function keys(event: KeyboardEvent<HTMLElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      field.current?.focus();
      close();
      dismiss?.();
    } else if (event.key === "Enter" && expanded) {
      event.preventDefault();
      choose(entries[active < 0 ? 0 : active].href);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const count = open ? entries.length : resultsFor(query).length;
      if (!count) return;
      const position =
        event.key === "ArrowDown" ? (active + 1) % count : active <= 0 ? count - 1 : active - 1;
      setActive(position);
      requestAnimationFrame(() =>
        document.getElementById(optionId(position))?.scrollIntoView({ block: "nearest" }),
      );
    }
  }

  return (
    <div
      className={styles.searchField}
      role="search"
      onBlur={(event) => {
        if (!dismiss && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <div className={styles.inputBox}>
        <Magnifier strokeWidth={1.5} size={20} aria-hidden="true" />
        <input
          ref={field}
          role="combobox"
          type="text"
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={expanded}
          aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
          value={query}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={keys}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
        />
      </div>
      <div
        data-dropdown
        className={styles.results}
        hidden={!open}
        onMouseDown={(event) => event.preventDefault()}
      >
        <div
          id={listId}
          role="listbox"
          aria-label="Search results"
          hidden={!expanded}
          tabIndex={0}
          onKeyDown={keys}
          aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
        >
          {Array.from(new Set(entries.map((item) => item.group))).map((group) => {
            const matches = entries.filter((item) => item.group === group);
            return (
              <div role="group" aria-label={group} key={group}>
                <div aria-hidden="true" className={styles.groupTitle}>
                  {group}
                </div>
                {matches.map((item) => {
                  const position = entries.indexOf(item);
                  return (
                    <div
                      key={item.href}
                      role="option"
                      aria-selected={position === active}
                      id={optionId(position)}
                      onClick={() => choose(item.href)}
                    >
                      {item.title}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        {open && !entries.length && <p role="status">No matches. Try a term such as encoder or PID.</p>}
      </div>
    </div>
  );
}

export default function Search() {
  const mobile = useRef<HTMLDialogElement>(null);
  const close = () => mobile.current?.close();
  return (
    <>
      <div className={styles.inlineSearch}>
        <SearchField />
      </div>
      <button
        type="button"
        className={styles.searchTrigger}
        aria-label="Open search"
        aria-haspopup="dialog"
        onClick={() => {
          mobile.current?.showModal();
          mobile.current?.querySelector("input")?.focus();
        }}
      >
        <Magnifier size={20} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <Dialog ref={mobile} className={styles.searchDialog} aria-label="Search Rookie Pit">
        <div className={styles.dialogHeading}>
          <h2>Search Rookie Pit</h2>
          <button type="button" aria-label="Close search" onClick={close}>
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <SearchField dismiss={close} />
      </Dialog>
    </>
  );
}
