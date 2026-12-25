"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cx } from "@/components/ui/cx";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import type { SystemDesign } from "@/lib/schema";

type Node = NonNullable<SystemDesign["nodes"]>[number];
type Edge = NonNullable<SystemDesign["edges"]>[number];

export const tones = { ink: "border-text", teal: "border-signal", amber: "border-accent" };

/** A straight line where two boxes face each other, otherwise one corner. Returns the path and a place for its label. */
function route(a: Node, b: Node) {
  const top = Math.max(a.y, b.y);
  const bottom = Math.min(a.y + a.h, b.y + b.h);
  if (top < bottom) {
    const y = (top + bottom) / 2;
    const [x1, x2] = a.x < b.x ? [a.x + a.w, b.x] : [a.x, b.x + b.w];
    return { d: `M${x1} ${y}H${x2}`, x: (x1 + x2) / 2, y: y - 10, anchor: "middle" as const };
  }
  const left = Math.max(a.x, b.x);
  const right = Math.min(a.x + a.w, b.x + b.w);
  const [y1, y2] = a.y < b.y ? [a.y + a.h, b.y] : [a.y, b.y + b.h];
  if (left < right) {
    const x = (left + right) / 2;
    return { d: `M${x} ${y1}V${y2}`, x: x + 14, y: (y1 + y2) / 2 + 5, anchor: "start" as const };
  }
  const [x1, x2] = [a.x < b.x ? a.x + a.w : a.x, b.x + b.w / 2];
  return { d: `M${x1} ${a.y + a.h / 2}H${x2}V${a.y < b.y ? b.y : b.y + b.h}`, x: x2 + 14, y: (y1 + y2) / 2, anchor: "start" as const };
}

function Arrow({ edge, nodes }: { edge: Edge; nodes: Node[] }) {
  const { d, x, y, anchor } = route(nodes.find((n) => n.id === edge.from)!, nodes.find((n) => n.id === edge.to)!);
  const tone = edge.tone ?? "ink";
  return (
    <g className={tone === "amber" ? "text-accent" : "text-text"}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray={edge.dashed ? "6 6" : undefined} markerEnd={`url(#arrow-${tone})`} />
      {edge.label && (
        <text x={x} y={y} textAnchor={anchor} fill="currentColor" fontSize="14">
          {edge.label}
        </text>
      )}
    </g>
  );
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const square = "flex size-11 items-center justify-center rounded-control border border-text bg-panel disabled:opacity-40";

export function Diagram({ design, selected, onSelect }: { design: SystemDesign; selected: string; onSelect: (id: string) => void }) {
  const nodes = design.nodes!;
  const width = Math.max(...nodes.map((n) => n.x + n.w)) + 12;
  const height = Math.max(...nodes.map((n) => n.y + n.h)) + 12;
  const view = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [zoom, setZoom] = useState(100);
  const [fit, setFit] = useState(1);

  useEffect(() => {
    // Shrinks a little on narrow boards, but never so far that the text drops under 14px.
    const observer = new ResizeObserver(([entry]) => setFit(clamp(entry.contentRect.width / width, 0.875, 1)));
    observer.observe(view.current!);
    return () => observer.disconnect();
  }, [width]);

  const start = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || (e.target as Element).closest("button")) return;
    const box = view.current!;
    box.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, left: box.scrollLeft, top: box.scrollTop };
  };
  const move = (e: PointerEvent) => {
    const from = drag.current;
    if (from) view.current!.scrollTo(from.left - e.clientX + from.x, from.top - e.clientY + from.y);
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <div ref={view} tabIndex={0} role="group" aria-label={`${design.title}, diagram. Drag or use the arrow keys to move around.`}
        onPointerDown={start} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
        className="min-h-0 flex-1 cursor-grab overflow-auto active:cursor-grabbing">
        <div className="relative" style={{ width, height, zoom: (zoom / 100) * fit }}>
          <svg aria-hidden="true" width={width} height={height} className="absolute inset-0 overflow-visible">
            <defs>
              {(["ink", "amber"] as const).map((tone) => (
                <marker key={tone} id={`arrow-${tone}`} orient="auto" markerWidth="8" markerHeight="8" refX="8" refY="4" markerUnits="userSpaceOnUse">
                  <path d="M0 0L8 4L0 8Z" className={tone === "amber" ? "fill-accent" : "fill-text"} />
                </marker>
              ))}
            </defs>
            {design.edges?.map((edge) => <Arrow key={`${edge.from}-${edge.to}`} edge={edge} nodes={nodes} />)}
          </svg>
          {nodes.map((n) => (
            <button key={n.id} type="button" aria-pressed={n.id === selected} onClick={() => onSelect(n.id)}
              style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
              className={cx("absolute flex flex-col items-center justify-center rounded-image border-2 p-2 text-center text-base leading-[21px] hover:bg-selected", tones[n.tone], n.id === selected ? "bg-selected outline-3 outline-lamp" : "bg-panel")}>
              <b>{n.label}</b>
              {n.sub && (
                <span>
                  <RichText>{n.sub}</RichText>
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-none items-center gap-2">
        <button type="button" aria-label="Zoom out" disabled={zoom <= 70} onClick={() => setZoom(zoom - 10)} className={square}>
          <Icon name="minus" size={20} />
        </button>
        <span role="status" className="w-14 text-center font-mono text-sm">{zoom}%</span>
        <button type="button" aria-label="Zoom in" disabled={zoom >= 160} onClick={() => setZoom(zoom + 10)} className={square}>
          <Icon name="plus" size={20} />
        </button>
        <span className="pl-2 text-ui text-quiet">Select a box to read about it</span>
      </div>
      <ol className="sr-only" aria-label={`${design.title}, as text`}>
        {nodes.map((n) => {
          const next = design.edges?.filter((e) => e.from === n.id).map((e) => `${nodes.find((m) => m.id === e.to)!.label}${e.label ? ` (${e.label})` : ""}`);
          return (
            <li key={n.id}>
              {[n.label, n.sub].filter(Boolean).join(", ")}. {n.note}
              {!!next?.length && ` Leads to ${next.join(" and ")}.`}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
