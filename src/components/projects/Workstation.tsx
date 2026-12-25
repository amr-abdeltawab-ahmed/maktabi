"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { RichText } from "@/components/ui/RichText";
import { EmptyState } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import type { OpenSource, Project } from "@/lib/schema";
import { Screen } from "./Screen";

const TerminalBody = dynamic(() => import("@/components/terminal/TerminalBody").then((m) => m.TerminalBody), { ssr: false });

export type Item = Pick<Project, "slug" | "title" | "shortTitle" | "kind" | "categories" | "summary" | "cover"> & { tech: string[] };

const tabs = ["Projects", "Repositories", "Lab", "Activity", "Terminal"].map((label) => ({ id: label, label }));
const categories = [
  { id: "all", label: "All" },
  { id: "featured", label: "Featured", wide: true },
  { id: "pro", label: "Professional" },
  { id: "personal", label: "Personal" },
  { id: "open", label: "Open source", short: "Open" },
  { id: "lab", label: "Experiments", wide: true },
];

function Card({ item }: { item: Item }) {
  return (
    <Link href={`/projects/${item.slug}/`}
      className="flex flex-col overflow-hidden rounded-image border border-line bg-panel text-text hover:border-lamp hover:text-text">
      {item.cover ? (
        <Picture name={item.cover} alt="" sizes="(max-width: 743px) 100vw, 320px" className="h-31 w-full flex-none object-cover object-top phone:h-33 land:hidden" />
      ) : (
        <span aria-hidden="true" className="flex h-31 flex-none items-center justify-center bg-raised px-3 text-center font-mono text-[22px] font-bold text-signal phone:h-33 land:hidden">
          {item.tech[0]}
        </span>
      )}
      <span className="flex flex-col gap-1.5 p-4 land:gap-0.5 land:py-3">
        <span className="text-sm leading-[18px] text-accent">{item.kind}</span>
        <b className="text-[17px] leading-[22px] phone:text-lg">
          <span className="phone:hidden">{item.title}</span>
          <span className="hidden phone:inline">{item.shortTitle ?? item.title}</span>
        </b>
        <span className="text-sm leading-5 text-quiet phone:hidden land:hidden">
          <RichText>{item.summary}</RichText>
        </span>
        <span className="font-mono text-sm leading-[18px] text-muted">{item.tech.slice(0, 3).join(" · ")}</span>
      </span>
    </Link>
  );
}

function Panel({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div role="tabpanel" aria-label={title} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6 phone:hidden land:hidden">
      <h2 className="text-[22px] leading-7 font-bold">{title}</h2>
      {intro && <p className="max-w-160 text-quiet">{intro}</p>}
      {children}
    </div>
  );
}

export function Workstation({ title, items, repositories, profileUrl }: { title: string; items: Item[]; repositories: OpenSource["repositories"]; profileUrl: string }) {
  const [tab, setTab] = useState("Projects");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [tech, setTech] = useState("");

  const count = (id: string) => items.filter((p) => id === "all" || (p.categories as string[]).includes(id)).length;
  const shownTech = items.flatMap((p) => p.tech.slice(0, 3));
  const techs = [...new Set(shownTech)]
    .sort((a, b) => shownTech.filter((t) => t === b).length - shownTech.filter((t) => t === a).length)
    .slice(0, 10);
  const list = items.filter((p) =>
    (category === "all" || (p.categories as string[]).includes(category)) &&
    (!tech || p.tech.includes(tech)) &&
    [p.title, p.summary, p.kind, ...p.tech].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const clear = () => {
    setQuery("");
    setCategory("all");
    setTech("");
  };
  const experiments = items.filter((p) => p.categories.includes("lab"));
  const host = profileUrl.replace(/^https?:\/\//, "");

  return (
    <Screen x={9.03} y={9} w={81.6} h={75.8} label="Workstation" className="desk:bg-ground tab:px-6">
      <h1 className="text-title desk:sr-only tab:pb-3 phone:px-4 phone:pt-3 phone:pb-2 land:px-4 land:pt-4">{title}</h1>
      <div className="flex flex-none items-center justify-between border-line bg-panel desk:border-b desk:px-2 phone:hidden land:hidden">
        <Tabs label="Apps" items={tabs.filter((t) => t.id !== "Lab" || experiments.length)} value={tab} onChange={setTab} />
        <span aria-hidden="true" className="pr-3 font-mono text-sm text-muted tab:hidden">amr-os</span>
      </div>

      <div role="tabpanel" aria-label="Projects"
        className={cx("min-h-0 flex-1 flex-col desk:flex-row phone:flex land:flex", tab === "Projects" ? "flex" : "hidden")}>
        <div className="flex flex-none flex-col gap-4 desk:w-52 desk:overflow-y-auto desk:border-r desk:border-line desk:p-4 tab:py-4 phone:gap-0 phone:px-4 phone:pb-3 land:p-4">
          <label className="flex flex-col gap-1.5 text-sm leading-5 text-quiet phone:hidden">
            Search projects
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="laravel"
              className="h-11 w-full rounded-control border border-line bg-panel px-3 text-ui text-text" />
          </label>
          <div role="group" aria-label="Category" className="flex gap-0.5 desk:flex-col tab:flex-wrap tab:gap-2 phone:gap-2 phone:overflow-x-auto phone:p-0.5 land:flex-wrap land:gap-2">
            {categories.filter((c) => c.id === "all" || count(c.id)).map((c) => (
              <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}
                className={cx("flex items-center justify-between gap-3 rounded-control px-3 text-ui whitespace-nowrap desk:min-h-10 tab:min-h-11 tab:border tab:border-line phone:min-h-11 phone:border phone:font-semibold land:min-h-11 land:border land:border-line",
                  category === c.id ? "bg-selected text-text phone:border-lamp phone:bg-lamp phone:text-on-lamp" : "text-quiet hover:bg-raised phone:border-line phone:text-text",
                  c.wide && "phone:hidden")}>
                <span className={cx(c.short && "phone:hidden")}>{c.label}</span>
                {c.short && <span className="hidden phone:inline">{c.short}</span>}
                <span className="font-mono text-sm phone:hidden">{count(c.id)}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 phone:hidden land:hidden">
            <span id="tech-filter" className="text-sm leading-5 text-quiet">Technology</span>
            <div role="group" aria-labelledby="tech-filter" className="flex flex-wrap gap-1.5">
              {techs.map((t) => (
                <button key={t} type="button" aria-pressed={tech === t} onClick={() => setTech(tech === t ? "" : t)}
                  className={cx("min-h-8 rounded-tag border px-2 font-mono text-sm tab:min-h-11", tech === t ? "border-signal bg-signal text-ground" : "border-line text-quiet hover:bg-raised")}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-1 desk:overflow-y-auto desk:p-5 phone:px-4 land:px-4 land:pb-4">
          <p role="status" className="sr-only">{`${list.length} of ${items.length} projects shown`}</p>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4 phone:grid-cols-1 phone:gap-3 land:grid-cols-1 land:gap-2">
            {list.map((item) => (
              <li key={item.slug} className="grid">
                <Card item={item} />
              </li>
            ))}
          </ul>
          {!list.length && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <h2 className="text-xl leading-[26px] font-bold">No project matches that</h2>
              <p className="text-ui text-quiet">Try another technology, or clear the filters.</p>
              <Button onClick={clear}>Clear filters</Button>
            </div>
          )}
        </div>
      </div>

      {tab === "Repositories" && (
        <Panel title="Repositories">
          {repositories.length ? (
            <ul>
              {repositories.map((repo) => (
                <li key={repo.id} className="border-t border-line">
                  <a href={repo.url} className="flex items-center gap-5 py-4 text-text hover:text-text">
                    <Icon name="branch" size={24} className="text-signal" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <b className="font-mono break-words">{repo.name}</b>
                      <span className="text-ui text-quiet">
                        <RichText>{repo.description}</RichText>
                      </span>
                    </span>
                    <span className="font-mono text-sm text-quiet">{repo.language}</span>
                    <Icon name="external" className="text-quiet" />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No repositories listed yet" text="Public code will appear here." />
          )}
          <p className="border-t border-line pt-4 text-ui text-quiet">
            More on{" "}
            <a href={profileUrl} className="inline-flex min-h-11 items-center gap-1.5 font-semibold">
              {host}
              <Icon name="external" size={15} />
            </a>
          </p>
        </Panel>
      )}
      {tab === "Lab" && (
        <Panel title="Lab" intro="Small experiments, half-finished ideas and tools I made for myself.">
          <ul>
            {experiments.map((p) => (
              <li key={p.slug} className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line py-4">
                <Link href={`/projects/${p.slug}/`} className="w-50 flex-none font-bold">
                  {p.title}
                </Link>
                <span className="min-w-60 flex-1 text-quiet">
                  <RichText>{p.summary}</RichText>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {tab === "Activity" && (
        <Panel title="Recent activity">
          <EmptyState title="No activity listed" text="Recent work is on the public profile.">
            <Button href={profileUrl} iconAfter="external" className="self-start">
              {host}
            </Button>
          </EmptyState>
        </Panel>
      )}
      {tab === "Terminal" && (
        <div role="tabpanel" aria-label="Terminal" className="flex min-h-0 flex-1 flex-col tab:h-[50dvh] phone:hidden land:hidden">
          <TerminalBody className="min-h-0 flex-1" />
        </div>
      )}
    </Screen>
  );
}
