import type { ReactNode } from "react";

export function EmptyState({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-image border border-line p-5">
      <b className="text-lg leading-6">{title}</b>
      <span className="text-ui text-quiet">{text}</span>
      {children}
    </div>
  );
}
