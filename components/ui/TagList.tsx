import { cn } from "@/lib/utils";

interface TagListProps {
  tags: readonly string[];
  label?: string;
  className?: string;
}

export default function TagList({ tags, label, className }: TagListProps) {
  return (
    <ul role="list" aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      {tags.map((tag) => (
        <li
          key={tag}
          className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.6875rem] leading-none tracking-[0.04em] text-muted"
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}
