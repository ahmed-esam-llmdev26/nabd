import type { ReactNode } from "react";

/* Page header: one heading, one meta line, optional controls underneath. */
export default function PageHeader({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="pagehead">
      <h1>{title}</h1>
      {meta ? <p>{meta}</p> : null}
      {children}
    </header>
  );
}
