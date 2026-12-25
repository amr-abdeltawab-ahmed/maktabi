"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useOfficeData } from "@/components/shell/OfficeData";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { Icon, type IconName } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/IconButton";
import { Kbd } from "@/components/ui/Tag";
import { cvLink } from "@/lib/cv";
import { search, searchGroups, type SearchEntry } from "@/lib/search";
import { isDay, useStore } from "@/store";

type Item = { title: string; text?: string; icon?: IconName; href?: string; download?: boolean; target?: string; rel?: string; onPick?: () => void; group?: string };

/** The skill used in most places and the first company: something that is sure to find results. */
function suggestions(index: SearchEntry[]): Item[] {
  const uses = (e: SearchEntry) => e.text.split(", ").length;
  const skill = index.filter((e) => e.group === "Skills").sort((a, b) => uses(b) - uses(a))[0];
  const company = index.find((e) => e.group === "Companies");
  return [{ title: skill?.title, icon: "terminal" as const }, { title: company?.title, icon: "briefcase" as const }].filter((i): i is { title: string; icon: typeof i.icon } => !!i.title);
}

export function SearchBody({ onClose }: { onClose: () => void }) {
  const { index, cv, shortName } = useOfficeData();
  const { recentSearches, time, set } = useStore();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim();

  useEffect(() => input.current?.focus(), []);

  const type = (value: string) => {
    setQuery(value);
    setActive(0);
  };
  const asQuery = (items: Item[]) => items.map((item) => ({ ...item, onPick: () => type(item.title) }));
  const day = isDay(time);
  const goTo: Item[] = [
    { title: "Recruiter view", icon: "bolt", href: "/recruiter/" },
    { title: "Download CV", icon: "download", ...cvLink(cv) },
    { title: day ? "Switch to night" : "Switch to day", icon: day ? "sun" : "moon", onPick: () => set({ time: day ? "night" : "day" }) },
  ];
  const found = search(index, q);
  const groups: { name: string; items: Item[] }[] = q
    ? searchGroups.map((name) => ({ name, items: found.filter((e) => e.group === name).slice(0, 4).map((e) => ({ ...e, group: name })) })).filter((g) => g.items.length)
    : [
        recentSearches.length
          ? { name: "Recent, kept on this device", items: asQuery(recentSearches.map((title) => ({ title, icon: "reset" }))) }
          : { name: "Suggested", items: [{ title: "Featured projects", icon: "code", href: "/projects/" }, ...asQuery(suggestions(index))] },
        { name: "Go to", items: goTo },
      ];
  const count = groups.reduce((sum, g) => sum + g.items.length, 0);

  function onKeyDown(e: KeyboardEvent) {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (step && count) {
      e.preventDefault();
      const next = (active + step + count) % count;
      setActive(next);
      document.getElementById(`result-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && e.target === input.current) {
      e.preventDefault();
      document.getElementById(`result-${active}`)?.click();
    } else if (e.key === "Escape") {
      // A search field would use Esc to clear itself first.
      e.preventDefault();
      onClose();
    }
  }

  function row(item: Item, i: number) {
    const pick = () => {
      if (item.onPick) return item.onPick();
      if (q) set({ recentSearches: [q, ...recentSearches.filter((r) => r !== q)].slice(0, 5) });
      onClose();
    };
    const body: ReactNode = item.group ? (
      <>
        <span className="flex min-w-0 flex-col">
          <span aria-hidden="true" className="hidden text-sm leading-[18px] text-accent phone:block">{item.group}</span>
          <span className="font-semibold leading-[22px] phone:text-[17px] phone:leading-6">{item.title}</span>
          <span className="text-sm text-quiet phone:text-ui">{item.text}</span>
        </span>
        <Icon name="next" className="text-quiet phone:hidden" />
      </>
    ) : (
      <>
        <Icon name={item.icon!} className="text-quiet" />
        <span className="min-w-0 flex-1 text-ui">{item.title}</span>
      </>
    );
    const props = {
      id: `result-${i}`,
      role: "option",
      "aria-selected": i === active,
      tabIndex: -1,
      onClick: pick,
      onPointerMove: () => setActive(i),
      className: cx("flex w-full items-center gap-3 px-5 text-left text-text hover:text-text", i === active && "bg-selected phone:bg-transparent",
        item.group ? "min-h-13 justify-between gap-4 phone:border-b phone:border-line phone:py-2.5" : "min-h-11"),
    };
    if (!item.href) return <button key={i} type="button" {...props}>{body}</button>;
    const Tag = item.href.startsWith("/") && !item.download ? Link : "a";
    return <Tag key={i} href={item.href} download={item.download} target={item.target} rel={item.rel} {...props}>{body}</Tag>;
  }

  let n = 0;
  return (
    <div onKeyDown={onKeyDown} className="flex h-[min(640px,calc(100dvh-12dvh))] flex-col phone:h-dvh land:h-dvh">
      <div className="flex h-16 flex-none items-center gap-3 border-b border-line px-5 text-quiet phone:h-auto phone:gap-1 phone:border-0 phone:py-3 phone:pr-2 phone:pl-4">
        <label className="flex h-13 min-w-0 flex-1 items-center gap-3 phone:gap-2 phone:rounded-image phone:border phone:border-signal phone:bg-panel phone:px-3">
          <Icon name="search" size={20} />
          <input ref={input} value={query} onChange={(e) => type(e.target.value)} role="combobox" aria-label="Search the office" aria-expanded={count > 0}
            aria-controls="results" aria-activedescendant={count ? `result-${active}` : undefined} autoComplete="off" spellCheck={false}
            placeholder="Search projects, skills, companies" className="h-12 min-w-0 flex-1 border-0 bg-transparent text-lg text-text caret-lamp outline-none phone:text-[17px]" />
        </label>
        <button type="button" aria-label="Close search" onClick={onClose} className="phone:hidden">
          <Kbd>Esc</Kbd>
        </button>
        <IconButton icon="close" label="Close search" onClick={onClose} className="hidden! phone:inline-flex!" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto py-2">
        {/* The field keeps focus while results are clicked. */}
        <div id="results" role="listbox" aria-label="Results" onMouseDown={(e) => e.preventDefault()}>
          {groups.map((group) => (
            <div key={group.name} role="group" aria-label={group.name} className="py-2 phone:py-0">
              <div aria-hidden="true" className={cx("px-5 text-sm leading-6 font-semibold text-muted", q && "phone:hidden")}>{group.name}</div>
              {group.items.map((item) => row(item, n++))}
            </div>
          ))}
        </div>
        {!q && recentSearches.length > 0 && (
          <button type="button" onClick={() => set({ recentSearches: [] })} className="min-h-11 px-5 text-ui font-semibold text-signal">Clear recent</button>
        )}
        {q && !found.length && (
          <div role="status" className="flex flex-col items-start gap-3 p-6 phone:p-5">
            <h2 className="text-xl leading-[26px] font-bold">Nothing here called “{q}”</h2>
            <p className="text-quiet">Try a technology, a company or a project name. Or ask me directly.</p>
            <Button href="/contact/" icon="mail" onClick={onClose}>Ask {shortName}</Button>
          </div>
        )}
      </div>
      <div className="flex flex-none gap-5 border-t border-line px-5 py-3 text-sm text-quiet phone:hidden land:hidden">
        <span className="flex items-center gap-2">
          <Kbd>Up</Kbd>
          <Kbd>Down</Kbd> move
        </span>
        <span className="flex items-center gap-2">
          <Kbd>Enter</Kbd> open
        </span>
      </div>
    </div>
  );
}
