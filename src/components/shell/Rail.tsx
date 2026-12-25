"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui/cx";
import { Icon } from "@/components/ui/Icon";
import { useStore } from "@/store";
import { activeHref, navGroups } from "./nav";

const row = "flex h-11 flex-none items-center gap-3 rounded-control px-[13px] text-ui whitespace-nowrap";

export function Rail({ name }: { name: string }) {
  const current = activeHref(usePathname(), navGroups.flat());
  const pinned = useStore((s) => s.railPinned);
  const set = useStore((s) => s.set);
  const [first, ...rest] = name.split(" ");
  return (
    <nav aria-label="Sections" className="rail fixed inset-y-0 left-0 z-(--layer-nav) hidden flex-col gap-1 overflow-x-hidden overflow-y-auto border-r border-line bg-panel px-3 py-4 transition-[width] desk:flex">
      <Link href="/" aria-label={`${name}, office`} className="mb-2 flex items-center gap-3 text-text hover:text-text">
        <span className="w-12 flex-none rounded-image bg-lamp text-center font-mono text-lg leading-[48px] font-bold text-on-lamp">&gt;_</span>
        <span className="rail-text text-ui font-bold whitespace-nowrap">
          {first}
          <br />
          {rest.join(" ")}
        </span>
      </Link>
      {navGroups.map((group, i) => (
        <div key={i} className="contents">
          {i > 0 && <div className="mx-2.5 my-1 h-px flex-none bg-line" />}
          {group.map((item) => (
            <Link key={item.href} href={item.href} title={item.label} aria-current={item.href === current ? "page" : undefined}
              className={cx(row, item.href === current ? "bg-raised font-semibold text-accent hover:text-accent" : "font-medium text-quiet hover:bg-raised hover:text-text")}>
              <Icon name={item.icon} size={22} />
              <span className="rail-text">{item.label}</span>
            </Link>
          ))}
        </div>
      ))}
      <button type="button" aria-pressed={pinned} onClick={() => set({ railPinned: !pinned })} className={cx("rail-pin rail-text js-only mt-auto text-quiet hover:bg-raised hover:text-text", row)}>
        <Icon name={pinned ? "back" : "next"} size={22} />
        {pinned ? "Unpin menu" : "Pin menu open"}
      </button>
    </nav>
  );
}
