import { cvLink } from "./cv.ts";
import type { OfficeDataValue } from "./officeData.ts";
import { search } from "./search.ts";

export type Line = { a: string; b?: string; href?: string; error?: boolean };
type Action = { type: "clear" } | { type: "close" } | { type: "go"; href: string } | { type: "theme"; time: "day" | "night" | "local" };
export type Result = { lines: Line[]; action?: Action };

type Data = OfficeDataValue & { day: boolean };
type Command = { help?: [string, string]; run: (arg: string, data: Data) => Result | Line[] };

const to = (label: string, href: string): Line => ({ a: "Go to", b: label, href });
const error = (a: string, b: string): Line[] => [{ a, b, error: true }];

const commands: Record<string, Command> = {
  help: { run: () => Object.values(commands).flatMap((c) => (c.help ? [{ a: c.help[0], b: c.help[1] }] : [])) },
  about: { help: ["about", "Who I am"], run: (_, d) => [{ a: d.name, b: `${d.role}, ${d.city}` }, to("About me", "/about/")] },
  projects: {
    help: ["projects", "What I have built"],
    run: (_, d) => d.projects.filter((p) => p.personal).map((p) => ({ a: p.slug, b: p.title, href: `/projects/${p.slug}/` })),
  },
  skills: { help: ["skills", "What I work with"], run: (_, d) => [...d.skills.map((g) => ({ a: g.name, b: g.list })), to("Bookshelf", "/skills/")] },
  experience: {
    help: ["experience", "Where I have worked"],
    run: (_, d) => [
      ...d.roles.map((r) => ({ a: r.from, b: `${r.company}, ${r.type.replace("-", " ")}${r.to ? `, until ${r.to}` : ""}` })),
      to("Meeting room", "/experience/"),
    ],
  },
  opensource: {
    help: ["opensource", "Repositories"],
    run: (_, d) => [...d.repositories.map((r) => ({ a: "repository", b: r.name, href: r.url })), to("Workshop", "/open-source/")],
  },
  achievements: {
    help: ["achievements", "Milestones"],
    run: (_, d) => [...d.achievements.map((a) => ({ a: a.date, b: `${a.title}, ${a.subtitle}` })), to("Achievement wall", "/achievements/")],
  },
  contact: {
    help: ["contact", "Get in touch"],
    run: (_, d) => [
      { a: "email", b: d.email, href: `mailto:${d.email}` },
      ...d.links.map((l) => ({ a: l.id, b: l.url, href: l.url })),
      to("Contact desk", "/contact/"),
    ],
  },
  cv: { help: ["cv", "Get my CV"], run: (_, d) => [{ a: "cv", b: d.cv ? "Download CV" : "Recruiter view, prints to PDF", href: cvLink(d.cv).href }] },
  search: {
    help: ["search <word>", "Find a technology or company"],
    run: (arg, d) => {
      if (!arg) return error("Search for what?", "Try search followed by a word");
      const found = search(d.index, arg).slice(0, 8);
      return found.length ? found.map((e) => ({ a: e.group, b: e.title, href: e.href })) : error(`Nothing found for "${arg}".`, "Try a technology or a company");
    },
  },
  open: {
    help: ["open <project>", "Go to a project"],
    run: (arg, d) => {
      const project = d.projects.find((p) => p.slug === arg);
      if (!project) return error(arg ? `No project called "${arg}".` : "Open what?", "Type projects to list them");
      const href = `/projects/${project.slug}/`;
      return { lines: [{ a: "Open", b: project.title, href }], action: { type: "go", href } };
    },
  },
  theme: {
    help: ["theme [day|night|local]", "Office light"],
    run: (arg, d) => {
      const time = arg || (d.day ? "night" : "day");
      if (time !== "day" && time !== "night" && time !== "local") return error(`No light called "${arg}".`, "Use day, night or local");
      return { lines: [{ a: "Light", b: time === "local" ? "follows your local time" : time }], action: { type: "theme", time } };
    },
  },
  sudo: { run: () => [{ a: "Permission granted.", b: "Nice try. Coffee is this way", href: "/coffee/" }] },
  "git blame": { run: (_, d) => [{ a: "blame", b: `${d.name} wrote it. Nobody else to point at.`, href: "/about/" }] },
  clear: { help: ["clear", "Empty the screen"], run: () => ({ lines: [], action: { type: "clear" } }) },
  exit: { help: ["exit", "Close the terminal"], run: () => ({ lines: [], action: { type: "close" } }) },
};

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

export function run(input: string, data: Data): Result {
  const text = input.trim().toLowerCase().replace(/\s+/g, " ");
  if (!text) return { lines: [] };
  const name = Object.keys(commands).find((key) => text === key || text.startsWith(`${key} `));
  if (!name) {
    const word = text.split(" ")[0];
    const [best] = Object.keys(commands).sort((a, b) => distance(word, a) - distance(word, b));
    return { lines: error(`Unknown command: ${word}`, distance(word, best) <= 2 ? `Did you mean ${best}?` : "Type help to see what works") };
  }
  const result = commands[name].run(text.slice(name.length + 1), data);
  return Array.isArray(result) ? { lines: result } : result;
}

/** What Tab can finish the input with. */
export function complete(input: string, data: OfficeDataValue) {
  const text = input.toLowerCase();
  if (!text.trim()) return [];
  const all = [
    ...Object.keys(commands).filter((key) => key !== "sudo" && key !== "git blame"),
    ...data.projects.map((p) => `open ${p.slug}`),
    ...["day", "night", "local"].map((time) => `theme ${time}`),
  ];
  return all.filter((c) => c.startsWith(text) && c !== text).slice(0, 4);
}
