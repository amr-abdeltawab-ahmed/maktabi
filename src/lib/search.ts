import type { Content } from "./content.ts";
import { techName, whereUsed } from "./skills.ts";

export const searchGroups = ["Projects", "Companies", "Skills", "System designs", "Repositories", "Achievements", "Contact"] as const;

export type SearchEntry = {
  group: (typeof searchGroups)[number];
  title: string;
  text: string;
  href: string;
  words?: string;
};

export function buildSearchIndex(content: Content): SearchEntry[] {
  const { profile, projects, experience, skills, systemDesigns, openSource, achievements } = content;
  const tech = (ids: string[]) => ids.map((id) => techName(content, id)).join(", ");
  return [
    ...projects.filter((p) => !p.experience).map((p) => ({
      group: "Projects" as const,
      title: p.title,
      text: p.blurb ? `${p.blurb}. ${tech(p.tech.slice(0, 3))}` : p.summary,
      href: `/projects/${p.slug}/`,
      words: tech(p.tech),
    })),
    ...experience.filter((r) => r.type !== "education" && r.type !== "self-employed").map((r) => ({
      group: "Companies" as const,
      title: r.company,
      text: `${r.role}, ${r.type.replace("-", " ")}`,
      href: "/experience/",
      words: tech(r.tech),
    })),
    ...skills.skills.flatMap((s) => {
      const where = whereUsed(content, [s.id]).join(", ");
      return where ? [{ group: "Skills" as const, title: s.name, text: where, href: "/skills/" }] : [];
    }),
    ...systemDesigns.map((d) => ({
      group: "System designs" as const,
      title: d.searchTitle ?? d.title,
      text: d.summary ?? d.tab,
      href: `/system-design/#${d.id}`,
      words: [d.title, ...(d.nodes?.map((n) => n.label) ?? [])].join(" "),
    })),
    ...[...openSource.repositories, ...openSource.libraries, ...openSource.contributions].map((r) => ({
      group: "Repositories" as const,
      title: r.name,
      text: r.description,
      href: "/open-source/",
      words: r.language,
    })),
    ...achievements.filter((a) => a.date).map((a) => ({
      group: "Achievements" as const,
      title: a.title,
      text: a.subtitle,
      href: a.certificate ? `/achievements/#${a.slug}` : "/achievements/",
    })),
    { group: "Contact", title: `Email ${profile.shortName}`, text: profile.email, href: "/contact/", words: profile.links.map((l) => l.label).join(" ") },
  ];
}

export function search(index: SearchEntry[], query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return index.filter((entry) => {
    const haystack = `${entry.title} ${entry.text} ${entry.words ?? ""}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
