import type { Content } from "./content.ts";

export function techName(content: Content, id: string) {
  return content.skills.skills.find((s) => s.id === id)?.name ?? id;
}

export function whereUsed(content: Content, ids: string[]) {
  const uses = (tech: string[]) => tech.some((t) => ids.includes(t));
  return [
    ...content.experience.filter((role) => uses(role.tech)).map((role) => role.company),
    ...content.projects.filter((p) => !p.experience && uses(p.tech)).map((p) => p.shortTitle ?? p.title),
  ];
}

/** A shelf row stays short however many places used the skill. */
const brief = (places: string[]) => (places.length > 4 ? `${places.slice(0, 3).join(", ")} and ${places.length - 3} more` : places.join(", "));

export function skillGroups(content: Content) {
  return content.skills.groups.map((group) => ({
    id: group.id,
    name: group.name,
    shelf: group.shelf,
    rows: group.rows.map((row) => ({
      name: row.name ?? row.skills!.map((id) => techName(content, id)).join(", "),
      where: (row.skills && brief(whereUsed(content, row.skills))) || row.note || "",
    })),
  }));
}
