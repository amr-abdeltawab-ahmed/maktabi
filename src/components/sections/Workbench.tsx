"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { Chips } from "@/components/ui/Tabs";
import type { OpenSource } from "@/lib/schema";
import { isFilled } from "@/lib/text";

const tabs = [
  { id: "repositories", label: "My repositories" },
  { id: "libraries", label: "Libraries and tools" },
  { id: "contributions", label: "Contributions" },
] as const;

function Repository({ repo }: { repo: OpenSource["repositories"][number] }) {
  const counts = [["star", "Stars", repo.stars], ["branch", "Forks", repo.forks]] as const;
  return (
    <article className="flex flex-col gap-2 border-t border-line py-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 font-mono text-[17px] leading-6 font-bold wrap-anywhere">
          <a href={repo.url} className="text-text hover:text-text hover:underline">{repo.name}</a>
        </h2>
        <span className="text-sm text-signal">{repo.visibility}</span>
      </div>
      <p className="text-ui leading-[22px] text-quiet">
        <RichText>{repo.description}</RichText>
      </p>
      <div className="flex flex-wrap items-center gap-x-4 font-mono text-sm text-quiet">
        <span>
          <RichText>{repo.language}</RichText>
        </span>
        {counts.map(([icon, label, value]) =>
          isFilled(value) ? (
            <span key={label} className="flex items-center gap-1">
              <Icon name={icon} size={15} />
              <span className="sr-only">{label}:</span>
              <RichText>{value!}</RichText>
            </span>
          ) : null,
        )}
        {repo.docs && <a href={repo.docs} className="underline">Read the docs</a>}
      </div>
    </article>
  );
}

function Note({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col gap-1 border-t border-line py-4">
      <h2 className="text-[17px] leading-6 font-bold">{title}</h2>
      <p className="text-ui leading-[22px] text-quiet">
        <RichText>{text}</RichText>
      </p>
    </div>
  );
}

export function Workbench({ data }: { data: OpenSource }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("repositories");
  const list = data[tab];
  const { contributions } = data;
  // Libraries and contributions stay hidden until there is one, and a single tab needs no bar.
  const shown = tabs.filter((t) => t.id === "repositories" || data[t.id].length);
  const tabbed = shown.length > 1;
  return (
    <>
      {tabbed && (
        <div className="js-only">
          <Chips label="Kind of work" items={shown} value={tab} onChange={(id) => setTab(id as typeof tab)} />
        </div>
      )}
      <div role={tabbed ? "tabpanel" : undefined} aria-label={tabbed ? tabs.find((t) => t.id === tab)!.label : undefined}>
        {list.map((repo) => (
          <Repository key={repo.id} repo={repo} />
        ))}
        {!list.length && <Note title={tabs.find((t) => t.id === tab)!.label} text="None listed yet." />}
        {tab === "repositories" && contributions.length > 0 && (
          <section aria-labelledby="contributions" className="border-t border-line pt-4">
            <h2 id="contributions" className="pb-4 text-[17px] leading-6 font-bold">Contributions to other projects</h2>
            {contributions.map((repo) => (
              <Repository key={repo.id} repo={repo} />
            ))}
          </section>
        )}
      </div>
    </>
  );
}
