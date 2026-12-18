"use client";

import { usePathname } from "next/navigation";
import { isLessonPath, PageFrame } from "@/components/Shell";
import { Button, TextLink } from "@/components/ui/Primitives";
import styles from "./Utility.module.css";

export default function PageError({ retry }: { retry: () => void }) {
  const path = usePathname();
  const message = (
    <>
      <h1>This page couldn’t load</h1>
      <p className="lead">
        Check your connection and try again. If the problem continues, open Help to report it.
      </p>
      <div className={styles.links}>
        <Button variant="primary" onClick={retry}>
          Retry page
        </Button>
        <TextLink href="/help">Open help</TextLink>
        <TextLink href="/">Return home</TextLink>
      </div>
    </>
  );

  // The player normally provides its own main landmark.
  return isLessonPath(path) ? <PageFrame>{message}</PageFrame> : message;
}
