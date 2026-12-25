"use client";

import type { KeyboardEvent } from "react";
import { cx } from "./cx";

type Props = { label: string; items: { id: string; label: string }[]; value: string; onChange: (id: string) => void };

function arrows({ items, value, onChange }: Props) {
  return (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (items.findIndex((i) => i.id === value) + step + items.length) % items.length;
    onChange(items[next].id);
    (event.currentTarget.children[next] as HTMLElement).focus();
  };
}

export function Tabs(props: Props) {
  return (
    <div role="tablist" aria-label={props.label} onKeyDown={arrows(props)} className="flex overflow-x-auto border-b border-line">
      {props.items.map((item) => {
        const on = item.id === props.value;
        return (
          <button key={item.id} type="button" role="tab" aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => props.onChange(item.id)}
            className={cx("min-h-12 px-4 whitespace-nowrap", on ? "font-bold text-text shadow-[inset_0_-3px_0_var(--signal)]" : "font-medium text-quiet hover:bg-raised hover:text-text")}>
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

/** Tabs drawn as separate buttons. */
export function Chips(props: Props) {
  return (
    <div role="tablist" aria-label={props.label} onKeyDown={arrows(props)} className="flex flex-wrap gap-2">
      {props.items.map((item) => {
        const on = item.id === props.value;
        return (
          <button key={item.id} type="button" role="tab" aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => props.onChange(item.id)}
            className={cx("min-h-11 rounded-control border px-3 text-ui font-semibold", on ? "border-lamp bg-lamp text-on-lamp" : "border-line text-quiet hover:bg-raised")}>
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
