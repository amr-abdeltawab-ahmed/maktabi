import type { Content } from "./content.ts";
import { buildSearchIndex } from "./search.ts";
import { skillGroups } from "./skills.ts";

/** The part of the content that client code (terminal, search, home states) reads. */
export function officeData(content: Content) {
  const { profile, site, office, projects, experience, achievements, openSource } = content;
  return {
    index: buildSearchIndex(content),
    name: profile.name,
    shortName: profile.shortName,
    role: profile.role,
    city: profile.city,
    email: profile.email,
    links: profile.links,
    cv: profile.cv,
    prompt: site.room.terminalPrompt,
    messages: site.messages,
    zones: office.zones,
    projects: projects.map((p) => ({ slug: p.slug, title: p.title, personal: !p.experience })),
    skills: skillGroups(content).map((g) => ({ name: g.name, list: g.rows.map((row) => row.name).join(", ") })),
    roles: experience.map(({ company, type, from, to }) => ({ company, type, from, to })),
    achievements: achievements.flatMap((a) => (a.date ? [{ date: a.date, title: a.title, subtitle: a.subtitle }] : [])),
    repositories: [...openSource.repositories, ...openSource.libraries, ...openSource.contributions].map(({ name, url }) => ({ name, url })),
  };
}

export type OfficeDataValue = ReturnType<typeof officeData>;
