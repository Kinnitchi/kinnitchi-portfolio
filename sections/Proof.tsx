import SectionFrame from "@/components/ui/SectionFrame";
import { metrics, metricsNote } from "@/data/portfolio";

export default function Proof() {
  return (
    <SectionFrame variant="band" label="Em números">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex flex-col gap-3">
            <dt className="eyebrow order-2">{metric.label}</dt>
            <dd className="order-1 font-serif text-[clamp(3rem,2.2rem+2.6vw,4.75rem)] leading-none tracking-[-0.02em] tabular-nums">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-10 font-mono text-xs text-muted">{metricsNote}</p>
    </SectionFrame>
  );
}
