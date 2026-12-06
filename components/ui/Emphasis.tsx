import type { EmphasisLine } from "@/data/portfolio";

interface EmphasisProps {
  line: EmphasisLine;
}

/** Renders `lead <em>emphasis</em>suffix` — the italic carries the stress, not colour. */
export default function Emphasis({ line }: EmphasisProps) {
  return (
    <>
      {line.lead}
      <em>{line.emphasis}</em>
      {line.suffix}
    </>
  );
}
