import type { ReactNode } from "react";

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-tag border border-line px-2 py-0.5 font-mono text-sm whitespace-nowrap text-quiet">
      {children}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-tag border border-line bg-raised px-2 font-mono text-sm text-quiet">{children}</kbd>;
}
