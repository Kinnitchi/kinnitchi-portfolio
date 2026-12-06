import { useEffect, useState } from "react";

/** A thin band just above the middle of the viewport: the section crossing it is "active". */
const ACTIVE_BAND = "-45% 0px -50% 0px";

/**
 * Tracks which section the reader is on.
 * Returns the id of the section currently crossing the middle band of the viewport,
 * starting on the first id until the observer reports otherwise.
 */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState<string>(ids[0] ?? "");
  // Re-subscribe only when the list's content changes, not its identity.
  const key = ids.join("|");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((entry) => entry.isIntersecting).at(-1);
        if (entering) setActive(entering.target.id);
      },
      { rootMargin: ACTIVE_BAND, threshold: 0 },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [key]);

  return active;
}
