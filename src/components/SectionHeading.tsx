import type { ReactNode } from "react";

export default function SectionHeading({ title, id, action }: { title: string; id?: string; action?: ReactNode }) {
  return <div className="section-head"><h2 id={id}>{title}</h2>{action}</div>;
}
