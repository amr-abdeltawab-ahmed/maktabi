"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Icon } from "@/components/ui/Icon";
import { Kbd } from "@/components/ui/Tag";
import type { Zone } from "@/lib/schema";
import { zoneFor, zoneHref } from "@/office/zones";

const glass = "border border-line bg-glass";
const step = "flex min-h-11 items-center gap-2 px-4 text-ui text-quiet hover:text-text";

/** The way back and to the neighbouring views, on every section. */
export function SectionChrome({ zones }: { zones: Zone[] }) {
  const zone = zoneFor(usePathname(), zones);
  const router = useRouter();

  useEffect(() => {
    if (!zone) return;
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, select");
      if (e.key === "Escape" && !e.defaultPrevented && !typing && !document.querySelector("dialog[open]")) router.push("/");
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [zone, router]);

  if (!zone) return null;
  const neighbour = (id?: string) => {
    const found = zones.find((z) => z.id === id);
    return found ? { href: zoneHref(found), label: found.label } : { href: "/", label: "Office" };
  };
  const previous = neighbour(zone.previous);
  const next = neighbour(zone.next);
  return (
    <>
      <div className="absolute top-5 left-[calc(var(--rail)+24px)] z-(--layer-nav) flex items-center gap-3 tab:top-6 tab:left-6 phone:top-2 phone:left-2 land:top-2 land:left-2">
        <Link href="/" aria-label="Office" className={`${glass} flex min-h-11 items-center gap-2 rounded-control px-4 text-ui font-semibold text-text hover:text-text phone:size-11 phone:justify-center phone:px-0 land:size-11 land:justify-center land:px-0`}>
          <Icon name="back" />
          <span className="phone:hidden land:hidden">Office</span>
        </Link>
        <span className="hidden desk:block">
          <Kbd>Esc</Kbd>
        </span>
      </div>
      {zone.previous && (
        <nav aria-label="Neighbouring views" className={`${glass} absolute bottom-5 left-[calc(var(--rail)+24px)] z-(--layer-nav) hidden items-center gap-1 rounded-control desk:flex`}>
          <Link href={previous.href} className={step}>
            <Icon name="back" size={16} />
            {previous.label}
          </Link>
          <span className="h-5 w-px bg-line" />
          <Link href={next.href} className={step}>
            {next.label}
            <Icon name="next" size={16} />
          </Link>
        </nav>
      )}
    </>
  );
}
