import type { Fact } from "@/lib/content";
import RichText from "./RichText";

/* Facts row: label above value, wrapping on narrow screens. */
export default function FactsRow({ items }: { items: Fact[] }) {
  if (!items.length) return null;
  return (
    <dl className="facts">
      {items.map((fact) => (
        <div className="fact" key={fact.key}>
          <dt>{fact.label}</dt>
          <dd dir="auto">
            <RichText text={fact.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
