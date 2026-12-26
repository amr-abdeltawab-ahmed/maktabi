"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import type { Zone } from "@/lib/schema";
import { play } from "@/lib/sound";
import { useStore } from "@/store";
import { zoneHref } from "./zones";

function Lamps({ zones, phone, className }: { zones: Zone[]; phone?: boolean; className: string }) {
  const visited = useStore((s) => s.visited);
  const set = useStore((s) => s.set);
  const hovering = useStore((s) => s.hover !== null);
  const intro = useStore((s) => s.hydrated && !s.introSeen);
  const spot = intro ? zones.find((z) => z.route === "/projects") : undefined;
  const centre = spot && (phone ? spot.phoneLamp! : spot.lamp);
  return (
    <div className={`lamps absolute inset-0 ${className}`}>
      <span aria-hidden="true" data-hover={!centre || undefined} className="lamps-shade pointer-events-none absolute inset-0 transition-opacity" style={{
        zIndex: centre ? 2 : 0,
        opacity: centre || hovering ? 1 : 0,
        background: centre
          ? `radial-gradient(circle ${phone ? 100 : 190}px at ${centre.x}% ${centre.y}%, transparent 80%, rgb(10 13 20 / 0.74))`
          : "rgb(10 13 20 / 0.35)",
      }} />
      {zones.map((zone) => {
        const at = phone ? zone.phoneLamp! : zone.lamp;
        const show = () => set({ hover: zone.id });
        const hide = () => set({ hover: null });
        return (
          <Link key={zone.id} href={zoneHref(zone)} aria-label={`${zone.label}. ${zone.hint}`} className="lamp text-text" style={{ "--x": at.x, "--y": at.y } as CSSProperties}
            data-show={zone.showOn?.join(" ")} data-pin={zone.pinnedOn?.join(" ")} data-visited={visited.includes(zone.id) || undefined}
            data-spot={zone === spot || undefined} data-right={at.x > 66 || undefined} onClick={() => play("lamp")}
            onMouseEnter={show} onMouseLeave={hide} onFocus={(e) => e.currentTarget.matches(":focus-visible") && show()} onBlur={hide}>
            <span className="lamp-dot" />
            <span aria-hidden="true" className="lamp-label" data-side={phone ? "bottom" : zone.lamp.side}>
              <span className="text-ui font-bold phone:text-sm">{zone.label}</span>
              <small className="text-sm leading-[18px] text-quiet">{zone.hint}</small>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function Hotspots({ zones }: { zones: Zone[] }) {
  return (
    <>
      <Lamps zones={zones} className="phone:hidden" />
      <Lamps zones={zones.filter((z) => z.phoneLamp)} phone className="lamps-phone hidden [--accent:var(--color-lamp)] phone:block" />
    </>
  );
}
