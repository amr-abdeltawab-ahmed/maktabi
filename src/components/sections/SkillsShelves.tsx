"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { SidePanel } from "@/components/ui/SidePanel";
import { Chips } from "@/components/ui/Tabs";
import type { skillGroups } from "@/lib/skills";
import { InStage } from "@/office/InStage";

type Group = ReturnType<typeof skillGroups>[number];

// The top of each shelf in the bookshelf picture, of 1440x900.
const shelves = [162, 357, 551, 744, 8];
// Without JavaScript there are no tabs, so every screen gets the accordion.
const noJs = "[html:not(.js)_&]:block";

function Rows({ rows, className }: { rows: Group["rows"]; className: string }) {
  return (
    <dl className="flex flex-col">
      {rows.map((row) => (
        <div key={row.name} className={className}>
          <dt className="text-[17px] leading-[22px] font-bold phone:text-base">
            <RichText>{row.name}</RichText>
          </dt>
          <dd className="text-ui leading-[22px] text-quiet">
            <RichText>{row.where}</RichText>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Holds the panel too, because the frame around the shelf lies on the picture, under the panel. */
export function SkillsShelves({ groups, label, header, footer }: { groups: Group[]; label: string; header: ReactNode; footer: ReactNode }) {
  // The design opens on the second group.
  const first = (groups[1] ?? groups[0]).id;
  const [id, setId] = useState(first);
  const current = groups.find((g) => g.id === id)!;
  return (
    <>
      <InStage x={5.42} y={shelves[current.shelf] / 9} w={63.33} h={20.89} className="pointer-events-none! hidden rounded-control border-2 border-lamp shadow-[0_0_50px_rgb(244_169_91/0.35)] desk:block">
        {null}
      </InStage>
      <SidePanel label={label} width={460} className="flex flex-col gap-4 desk:min-h-[min(800px,calc(100dvh-40px))] desk:p-7! phone:-mt-[72px]! phone:p-0! phone:pb-24!">
        {header}
        <div className="js-only flex flex-col gap-4 phone:hidden">
          <Chips label="Skill categories" items={groups.map((g) => ({ id: g.id, label: g.name }))} value={id} onChange={setId} />
          <div role="tabpanel" aria-label={current.name}>
            <h2 className="mt-2 mb-4 text-xl leading-[26px] font-bold text-accent">{current.name}</h2>
            <Rows rows={current.rows} className="border-t border-line py-3" />
          </div>
        </div>
        <div className={`hidden phone:block ${noJs}`}>
          {groups.map((group) => (
            <details key={group.id} name="skills" open={group.id === first} className="group border-t border-line">
              <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between px-5 group-open:text-accent [&::-webkit-details-marker]:hidden">
                <h2 className="text-[17px] leading-6 font-bold">{group.name}</h2>
                <Icon name="plus" className="group-open:hidden" />
                <Icon name="minus" className="hidden group-open:block" />
              </summary>
              <div className="px-5 pb-3">
                <Rows rows={group.rows} className="py-[5px]" />
              </div>
            </details>
          ))}
        </div>
        {footer}
      </SidePanel>
    </>
  );
}
