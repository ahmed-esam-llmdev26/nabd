import type { ReactNode } from "react";

/*
  Tag chip: the only chip shape in the app.
  Renders a link when given href, otherwise a plain chip (used inside cards,
  where a nested anchor would be invalid).
*/
export default function TagChip({
  href,
  active,
  count,
  children,
}: {
  href?: string;
  active?: boolean;
  count?: number;
  children: ReactNode;
}) {
  const className = "chip" + (active ? " on" : "");
  const body = (
    <>
      <span className="chip-label">{children}</span>
      {typeof count === "number" ? <span className="chip-count">{count}</span> : null}
    </>
  );
  if (!href) return <span className={className}>{body}</span>;
  return (
    <a className={className} href={href}>
      {body}
    </a>
  );
}
