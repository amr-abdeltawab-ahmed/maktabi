"use client";

import { useState } from "react";
import { cx } from "@/components/ui/cx";
import { RichText } from "@/components/ui/RichText";
import type { Role } from "@/lib/schema";
import { isFilled } from "@/lib/text";
import { InStage } from "@/office/InStage";

type Entry = Role & { title: string; period: string; stack: string };

/** Months since year 0. A year alone counts as its January, or its December when it ends something. */
function months(date: string, end = false) {
  const [year, month] = date.split("-").map(Number);
  return year * 12 + (month ? month - 1 : end ? 11 : 0);
}

function tone(role: Role) {
  if (!role.to) return ["border-lamp", "bg-lamp text-on-lamp"];
  if (role.type === "education") return ["border-muted", "bg-muted text-ground"];
  return ["border-signal", "bg-signal text-ground"];
}

export function Timeline({ title, roles, now }: { title: string; roles: Entry[]; now: string }) {
  const [id, setId] = useState(roles[0].id);
  const current = roles.find((r) => r.id === id)!;
  const start = Math.min(...roles.map((r) => months(r.from)));
  const span = Math.max(...roles.map((r) => months(r.to ?? now, true) + 1)) - start;
  const at = (month: number) => `${((month - start) / span) * 100}%`;
  const firstYear = Math.ceil(start / 12);
  const lastYear = Math.floor((start + span - 1) / 12);
  const step = Math.max(1, Math.ceil((lastYear - firstYear + 1) / 8));
  const years = Array.from({ length: Math.max(0, Math.floor((lastYear - firstYear) / step) + 1) }, (_, i) => firstYear + i * step);
  return (
    <InStage x={13.96} y={8} w={72} h={66.2} className="hidden flex-col gap-3 overflow-auto bg-ground p-8 desk:flex">
      <p aria-hidden="true" className="text-title">{title}</p>
      <div className="relative flex-none pt-[34px]">
        {years.map((year) => (
          <span key={year} aria-hidden="true" className="absolute inset-y-0 border-l border-line" style={{ left: at(year * 12) }}>
            <span className="absolute top-0 -left-px bg-ground pr-1 font-mono text-sm text-muted">{year}</span>
          </span>
        ))}
        <div className={cx("relative flex flex-col", roles.length > 4 ? "gap-1.5" : "gap-[11px]")}>
          {roles.map((role) => {
            const on = role.id === id;
            const [line, fill] = tone(role);
            const from = months(role.from);
            const to = months(role.to ?? now, true) + 1;
            return (
              <button key={role.id} type="button" aria-pressed={on} title={`${role.company}, ${role.period}`} onClick={() => setId(role.id)}
                className={cx("min-w-11 truncate rounded-control border-2 px-3 text-left font-bold", roles.length > 4 ? "h-11" : "h-13", line, on ? fill : "bg-raised hover:bg-selected")}
                style={{ marginLeft: `min(${at(from)}, 100% - 44px)`, width: role.to ? `calc(${((to - from) / span) * 100}% - 8px)` : `${((to - from) / span) * 100}%` }}>
                {role.company}
              </button>
            );
          })}
        </div>
      </div>
      <div aria-live="polite" className="mt-1 flex gap-8 border-t border-line pt-4">
        <div className="flex w-[230px] flex-none flex-col gap-1">
          <h2 className="text-[22px] leading-7 font-bold">{current.company}</h2>
          <p className="text-ui leading-[22px]">{current.title}</p>
          <p className="font-mono text-sm text-quiet">{current.period}</p>
        </div>
        <ul className="flex min-w-0 flex-1 flex-col gap-2">
          {current.work.filter((line) => isFilled(line)).map((line) => (
            <li key={line} className="text-ui leading-[22px]">
              <RichText>{line}</RichText>
            </li>
          ))}
        </ul>
        <div className="flex w-[300px] min-w-0 flex-col gap-2.5">
          <p className="font-mono text-sm leading-[21px] text-signal">{current.stack}</p>
          {current.decision && (
            <p className="text-ui leading-[22px] text-quiet">
              <RichText>{current.decision}</RichText>
            </p>
          )}
        </div>
      </div>
    </InStage>
  );
}
