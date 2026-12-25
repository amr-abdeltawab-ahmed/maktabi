"use client";

import Link from "next/link";
import { useState } from "react";
import { cx } from "@/components/ui/cx";
import { RichText } from "@/components/ui/RichText";
import type { SystemDesign } from "@/lib/schema";
import { useHash } from "@/lib/useHash";
import { Diagram, tones } from "./Diagram";
import { Screen } from "./Screen";

type Names = Record<string, string>;

const paper = "bg-[color-mix(in_srgb,var(--color-lamp)_40%,var(--panel))]";

function Cases({ cases, names }: { cases: NonNullable<SystemDesign["cases"]>; names: Names }) {
  return (
    <ul className="min-h-0 overflow-y-auto">
      {cases.map((item) => (
        <li key={item.title} className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line-strong py-4">
          <h3 className="w-60 text-[17px] leading-6 font-bold">{item.title}</h3>
          <p className="min-w-60 flex-1">
            <RichText>{item.text}</RichText>{" "}
            <Link href={`/projects/${item.project}/`} className="inline-block font-semibold underline">
              {names[item.project]}
            </Link>
          </p>
        </li>
      ))}
    </ul>
  );
}

function SeenIn({ project, note, names }: { project?: string; note: string; names: Names }) {
  return (
    <div className="flex flex-col gap-2">
      {project && (
        <>
          <span className="text-sm">Seen in</span>
          <Link href={`/projects/${project}/`} className="font-bold text-accent underline hover:text-accent">
            {names[project]}
          </Link>
        </>
      )}
      <p className="text-sm leading-5">
        <RichText>{note}</RichText>
      </p>
    </div>
  );
}

/** Phones: the same boxes as steps in a column; a tap opens the note. */
function Steps({ design, selected, onSelect }: { design: SystemDesign; selected: string; onSelect: (id: string) => void }) {
  const nodes = design.nodes!;
  const linked = (a: string, b: string) => design.edges?.some((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a));
  return (
    <>
      <ol className="flex flex-col">
        {nodes.map((n, i) => (
          <li key={n.id} className="flex flex-col items-center">
            <button type="button" aria-expanded={n.id === selected} onClick={() => onSelect(n.id === selected ? "" : n.id)}
              className={cx("w-full rounded-image border-2 p-3 leading-[22px]", tones[n.tone], n.id === selected ? "bg-selected" : "bg-panel")}>
              <b className="block">{n.label}</b>
              {n.sub && <RichText>{n.sub}</RichText>}
            </button>
            {n.id === selected && (
              <p className={cx("mt-1 w-full rounded-tag p-3 text-ui leading-[22px]", paper)}>
                <RichText>{n.note}</RichText>
              </p>
            )}
            {i < nodes.length - 1 && <span aria-hidden="true" className={cx("h-5 w-0.5", linked(n.id, nodes[i + 1].id) && "bg-text")} />}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-ui leading-[22px]">Tap a step to read about it.</p>
    </>
  );
}

export function Whiteboard({ title, designs, names }: { title: string; designs: SystemDesign[]; names: Names }) {
  const [id, setId] = useState(designs[0]?.id);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [opened, setOpened] = useState("");

  useHash((hash, back) => {
    const next = designs.find((d) => d.id === hash) ?? (back && !hash ? designs[0] : undefined);
    if (!next || next.id === id) return;
    setId(next.id);
    setOpened("");
  });

  const design = designs.find((d) => d.id === id);
  if (!design) return <h1 className="text-title relative p-6">{title}</h1>;
  const node = design.nodes?.find((n) => n.id === (picked[design.id] ?? design.selected)) ?? design.nodes?.[0];
  const select = (value: string) => setPicked({ ...picked, [design.id]: value });

  return (
    <Screen x={6.6} y={8.89} w={86.74} h={80.1} label="Whiteboard">
      <h1 className="text-title desk:sr-only tab:px-6 tab:pb-3 phone:py-[11px] phone:pr-4 phone:pl-15 phone:text-lg phone:leading-[34px] land:px-4 land:pt-4">{title}</h1>
      <div role="group" aria-label="Diagrams" className="flex gap-1 desk:absolute desk:top-20 desk:left-9 desk:z-1 desk:flex-wrap tab:flex-wrap tab:px-6 tab:pb-3 phone:gap-2 phone:overflow-x-auto phone:px-4 phone:py-0.5 land:flex-wrap land:px-4" data-time="day">
        {designs.map((d) => (
          <button key={d.id} type="button" aria-pressed={d.id === id}
            onClick={() => {
              setId(d.id);
              setOpened("");
              history.replaceState(null, "", `#${d.id}`);
            }}
            className={cx("min-h-11 rounded-control border-[1.5px] px-4 text-ui font-semibold whitespace-nowrap", d.id === id ? "border-text bg-text text-panel phone:border-lamp phone:bg-lamp phone:text-on-lamp" : "border-text bg-panel text-text desk:bg-transparent phone:border-line-strong")}>
            {d.tab}
          </button>
        ))}
      </div>
      <div data-time="day" className="relative min-h-0 flex-1 bg-linear-to-b from-panel/90 to-panel/70 text-text desk:flex desk:gap-5 desk:p-7 desk:pl-9 tab:mx-6 tab:mt-1 tab:rounded-image tab:bg-panel tab:p-5 phone:mx-4 phone:mt-3 phone:rounded-control phone:bg-panel phone:p-5 land:mx-4 land:my-3 land:rounded-control land:bg-panel land:p-4">
        <div className={cx("flex min-h-0 min-w-0 flex-1 flex-col", design.nodes ? "desk:pt-[102px]" : "desk:pt-[124px]")}>
          <h2 className="mb-3 font-hand text-[30px] leading-[34px] desk:absolute desk:top-6 desk:left-9 desk:mb-0 desk:text-[40px] desk:leading-11">{design.title}</h2>
          {design.nodes && (
            <>
              <div className="flex min-h-0 flex-1 flex-col phone:hidden land:hidden">
                <Diagram key={design.id} design={design} selected={node!.id} onSelect={select} />
              </div>
              <div className="hidden phone:block land:block">
                <Steps design={design} selected={opened} onSelect={setOpened} />
              </div>
            </>
          )}
          {design.cases && <Cases cases={design.cases} names={names} />}
          {(!design.nodes || design.project) && (
            <div className={cx("mt-3", design.nodes && "desk:hidden tab:hidden")}>
              <SeenIn project={design.project} note={design.note} names={names} />
            </div>
          )}
        </div>
        {node && (
          <aside aria-live="polite" className={cx("flex flex-col gap-3 rounded-[4px] p-5 desk:w-[clamp(220px,22%,276px)] desk:flex-none desk:rotate-[.6deg] desk:overflow-y-auto tab:mt-4 phone:hidden land:hidden", paper)}>
            <h3 className="font-hand text-[26px] leading-[30px]">{node.label}</h3>
            <p>
              <RichText>{node.note}</RichText>
            </p>
            <div className="mt-auto border-t border-accent/40 pt-3">
              <SeenIn project={design.project} note={design.note} names={names} />
            </div>
          </aside>
        )}
      </div>
    </Screen>
  );
}
