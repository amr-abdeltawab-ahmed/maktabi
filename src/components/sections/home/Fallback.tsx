"use client";

import Link from "next/link";
import { useOfficeData } from "@/components/shell/OfficeData";
import { navGroups } from "@/components/shell/nav";
import { Icon } from "@/components/ui/Icon";
import { zoneHref } from "@/office/zones";
import { useStore } from "@/store";

/** Without WebGL the desktop office also lists its sections beside the picture. */
export function Fallback() {
  const { zones } = useOfficeData();
  const off = useStore((s) => s.roomOff === "no-webgl");
  if (!off) return null;
  return (
    <nav aria-label="All sections" className="absolute inset-y-0 right-0 z-1 hidden w-[50%] overflow-y-auto bg-[linear-gradient(90deg,transparent,var(--ground)_120px)] pt-24 pr-10 pb-24 pl-30 desk:block">
      {navGroups.flat().slice(1).map(({ href, label, icon }) => (
        <Link key={href} href={href} className="flex items-center gap-4 border-b border-line py-3 text-text hover:text-text">
          <Icon name={icon} size={24} className="text-accent" />
          <span className="flex min-w-0 flex-1 flex-col">
            <b className="text-lg leading-6">{label}</b>
            <span className="text-ui leading-[22px] text-quiet">{zones.find((z) => zoneHref(z) === href)?.hint}</span>
          </span>
          <Icon name="next" className="text-quiet" />
        </Link>
      ))}
    </nav>
  );
}
