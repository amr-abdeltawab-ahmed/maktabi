import { segments } from "@/lib/text";

function Placeholder({ children }: { children: string }) {
  return <span className="border-b border-dashed border-accent font-mono text-sm text-accent">{children}</span>;
}

/** Renders [placeholders] and **bold**. Returns nothing for a hidden placeholder. */
export function RichText({ children }: { children: string | number }) {
  return segments(String(children)).map((s, i) =>
    s.kind === "placeholder" ? <Placeholder key={i}>{s.text}</Placeholder> : s.kind === "bold" ? <b key={i}>{s.text}</b> : s.text,
  );
}
