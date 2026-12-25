"use client";

import { usePathname } from "next/navigation";
import { useEffect, type CSSProperties } from "react";
import { imageSet, Picture } from "@/components/ui/Picture";
import type { Office } from "@/lib/schema";
import { useStore } from "@/store";
import { Hotspots } from "./Hotspots";
import { OfficeStage } from "./OfficeStage";
import { phoneQuery, zoneFor, zoneHref } from "./zones";

export function StageBox({ office }: { office: Office }) {
  const zone = zoneFor(usePathname(), office.zones);
  const id = zone?.id;
  const fallback = useStore((s) => s.roomOff === "no-webgl") && !zone;

  useEffect(() => {
    const zone = office.zones.find((z) => z.id === id);
    if (!zone) return;
    const { visited, set } = useStore.getState();
    set({ visited: visited.includes(zone.id) ? visited : [...visited, zone.id], lastRead: { href: zoneHref(zone), title: zone.label }, introSeen: true });
  }, [id, office]);

  const { picture } = office.office;
  const full = "absolute inset-0 size-full object-cover";
  return (
    <div className="stage" data-view={!zone ? "office" : zone.surface === "panel" ? "panel" : "section"} data-phone={zone?.phoneView} data-fallback={fallback || undefined}
      style={{ "--focus-phone": zone?.focus?.phone ?? 0.5, "--focus-land": zone?.focus?.land ?? 0.5 } as CSSProperties}>
      <div className="stage-box">
        {zone ? (
          <Picture key={zone.picture} name={zone.picture!} alt={zone.pictureAlt ?? ""} fetchPriority="high" className={full} />
        ) : (
          // Lazy, so only the picture of the current light and screen is downloaded.
          (["night", "day"] as const).map((time) => (
            <picture key={time} className={time === "night" ? "block day:hidden" : "hidden day:block"}>
              <source media={phoneQuery} srcSet={imageSet(office.phone.picture[time] ?? office.phone.picture.night).srcSet} sizes="100vw" />
              <Picture name={picture[time]!} alt={picture.alt} loading="lazy" fetchPriority="high" className={full} />
            </picture>
          ))
        )}
        <OfficeStage office={office} view={zone?.id ?? "office"} />
        {!zone && <Hotspots zones={office.zones} />}
      </div>
    </div>
  );
}
