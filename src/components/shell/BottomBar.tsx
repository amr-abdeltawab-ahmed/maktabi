"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui/cx";
import { Icon } from "@/components/ui/Icon";
import type { Zone } from "@/lib/schema";
import { zoneFor } from "@/office/zones";
import { useStore } from "@/store";
import { activeHref, navGroups, type NavItem } from "./nav";

const byHref = Object.fromEntries(navGroups.flat().map((i) => [i.href, i]));
const onTablet = ["/", "/projects/", "/system-design/", "/skills/", "/experience/", "/about/", "/contact/"];
// Phones show five: the tablet-only ones are hidden and search joins before contact.
const onPhone = ["/", "/projects/", "/experience/", "/contact/"];

const item = "flex-col items-center justify-center gap-1 text-sm leading-4 tab:max-w-26 tab:flex-1 phone:min-w-0 phone:flex-1 land:size-11";
const colors = (on: boolean) => (on ? "font-semibold text-accent hover:text-accent" : "font-medium text-quiet hover:text-text");

export function BottomBar({ zones }: { zones: Zone[] }) {
  const pathname = usePathname();
  const zone = zoneFor(pathname, zones);
  const set = useStore((s) => s.set);
  const items: NavItem[] = onTablet.map((href) => byHref[href]);
  const current = activeHref(pathname, items);
  return (
    <nav aria-label="Main"
      className={cx("fixed inset-x-0 bottom-0 z-(--layer-nav) hidden justify-center gap-2 border-t border-line bg-panel px-6 pb-[env(safe-area-inset-bottom)] tab:flex tab:h-20",
        zone?.phoneView !== "sheet" && "phone:flex phone:h-18 phone:gap-0 phone:px-1",
        !zone && "land:top-0 land:right-auto land:flex land:w-15 land:flex-col land:items-center land:gap-1 land:border-t-0 land:border-r land:px-0")}>
      {items.map(({ href, label, short, phone, icon }) => (
        <Link key={href} href={href} aria-current={href === current ? "page" : undefined}
          className={cx(item, "flex", !onPhone.includes(href) && "phone:hidden land:hidden", href === "/contact/" && "order-1", colors(href === current))}>
          <Icon name={icon} size={22} />
          {/* Still read out where only the icon shows. */}
          <span className="land:sr-only">
            <span className="phone:hidden">{short ?? label}</span>
            <span className="hidden phone:inline">{phone ?? short ?? label}</span>
          </span>
        </Link>
      ))}
      <button type="button" aria-label="Search" onClick={() => set({ overlay: "search" })} className={cx(item, "js-only hidden phone:flex land:flex", colors(false))}>
        <Icon name="search" size={22} />
        <span className="land:hidden">Search</span>
      </button>
    </nav>
  );
}
