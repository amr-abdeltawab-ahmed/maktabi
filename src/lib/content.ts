import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { z } from "zod";
import * as s from "./schema.ts";

export type Content = ReturnType<typeof loadContent>;

function fail(file: string, field: string, message: string): never {
  throw new Error(`content/${file}: ${field}: ${message}`);
}

export function loadContent(root = process.cwd()) {
  const read = <T extends z.ZodType>(file: string, schema: T): z.infer<T> => {
    let data: unknown;
    try {
      data = JSON.parse(readFileSync(join(root, "content", file), "utf8"));
    } catch (error) {
      fail(file, "file", (error as Error).message);
    }
    const result = schema.safeParse(data);
    if (result.success) return result.data;
    const issue = result.error.issues[0];
    fail(file, issue.path.join(".") || "(root)", issue.message);
  };
  const folder = <T extends z.ZodType<{ order: number }>>(dir: string, schema: T, key: "slug" | "id") =>
    readdirSync(join(root, "content", dir))
      .filter((name) => name.endsWith(".json"))
      .map((name) => {
        const item = read(`${dir}/${name}`, schema);
        if ((item as Record<string, unknown>)[key] !== name.slice(0, -5)) fail(`${dir}/${name}`, key, "must match the file name");
        return item;
      })
      .sort((a, b) => a.order - b.order);

  const office = read("office.json", s.officeSchema);
  const projects = folder("projects", s.projectSchema, "slug");
  // The gallery lamp opens the first featured project; with none it is not shown.
  const featured = projects.find((p) => p.featured);
  const zones = office.zones.flatMap((zone) => {
    if (zone.id !== "gallery") return [zone as s.Zone];
    return featured ? [{ ...zone, route: `/projects/${featured.slug}`, hint: featured.shortTitle ?? featured.title }] : [];
  });

  const content = {
    site: read("site.json", s.siteSchema),
    profile: read("profile.json", s.profileSchema),
    office: { ...office, zones },
    experience: read("experience.json", s.experienceSchema),
    skills: read("skills.json", s.skillsSchema),
    openSource: read("open-source.json", s.openSourceSchema),
    achievements: read("achievements.json", s.achievementsSchema),
    desk: read("desk.json", s.deskSchema),
    coffee: read("coffee.json", s.coffeeSchema),
    projects,
    systemDesigns: folder("system-designs", s.systemDesignSchema, "id"),
  };
  check(content, root);
  return content;
}

function check(c: Content, root: string) {
  const images: Record<string, { widths: number[] }> = JSON.parse(readFileSync(join(root, "content/images.json"), "utf8"));
  const set = <T>(items: T[], key: (item: T) => string, file: string) => {
    const ids = items.map(key);
    const twice = ids.find((value, i) => ids.indexOf(value) !== i);
    if (twice) fail(file, twice, "is used twice");
    return new Set(ids);
  };
  const tech = set(c.skills.skills, (x) => x.id, "skills.json");
  const slugs = set(c.projects, (x) => x.slug, "projects");
  const roles = set(c.experience, (x) => x.id, "experience.json");
  const diagrams = set(c.systemDesigns, (x) => x.id, "system-designs");
  const zones = set(c.office.zones, (x) => x.id, "office.json");
  set(c.achievements, (x) => x.slug, "achievements.json");

  const known = (ids: Set<string>, value: string | null | undefined, file: string, field: string) => {
    if (value && !ids.has(value)) fail(file, field, `unknown id "${value}"`);
  };
  const picture = (name: string | null | undefined, file: string, field: string) => {
    if (!name) return;
    if (!images[name]) fail(file, field, `"${name}" is not in content/images.json`);
    for (const width of images[name].widths)
      if (!existsSync(join(root, "public/images", `${name}-${width}.webp`))) fail(file, field, `run "npm run images", ${name}-${width}.webp is missing`);
  };

  const { cv, portrait } = c.profile;
  // The CV file is not in the repository. Without it the recruiter view, which prints, stands in.
  if (cv?.startsWith("/") && !existsSync(join(root, "public", cv))) {
    console.warn(`content/profile.json: cv: public${cv} does not exist, so the buttons open the recruiter view`);
    c.profile.cv = null;
  }
  picture(portrait, "profile.json", "portrait");

  c.experience.forEach((role) => {
    role.tech.forEach((t) => known(tech, t, "experience.json", `${role.id}.tech`));
    known(slugs, role.project, "experience.json", `${role.id}.project`);
  });
  c.skills.groups.forEach((group) => group.rows.forEach((row) => row.skills?.forEach((t) => known(tech, t, "skills.json", `${group.id}.rows`))));
  c.projects.forEach((p) => {
    const file = `projects/${p.slug}.json`;
    p.tech.forEach((t) => known(tech, t, file, "tech"));
    p.related.forEach((r) => known(slugs, r, file, "related"));
    known(diagrams, p.diagram, file, "diagram");
    known(roles, p.experience, file, "experience");
    picture(p.cover, file, "cover");
    p.screens?.forEach((screen) => picture(screen.image, file, "screens"));
  });
  c.systemDesigns.forEach((d) => {
    const file = `system-designs/${d.id}.json`;
    const nodes = new Set(d.nodes?.map((n) => n.id));
    known(slugs, d.project, file, "project");
    d.cases?.forEach((item) => known(slugs, item.project, file, "cases.project"));
    known(nodes, d.selected, file, "selected");
    d.edges?.forEach((e) => [e.from, e.to].forEach((n) => known(nodes, n, file, "edges")));
  });
  const targets = new Set([...zones, "office"]);
  c.office.zones.forEach((z) => {
    known(targets, z.previous, "office.json", `${z.id}.previous`);
    known(targets, z.next, "office.json", `${z.id}.next`);
    picture(z.picture, "office.json", `${z.id}.picture`);
  });
  [c.office.office.picture.night, c.office.office.picture.day, c.office.phone.picture.night, c.office.phone.picture.day].forEach((name) => picture(name, "office.json", "picture"));
  c.achievements.forEach((a) => picture(a.certificate?.image, "achievements.json", `${a.slug}.certificate.image`));

  // Every internal link must lead to a page that is built.
  const pages = new Set(["/", "/recruiter", ...c.office.zones.map((z) => z.route), ...[...slugs].map((slug) => `/projects/${slug}`)]);
  c.achievements.forEach(({ slug, action }) => {
    const path = action.href.split("#")[0].replace(/(?<=.)\/$/, "");
    if (!pages.has(path)) fail("achievements.json", `${slug}.action.href`, `no page at "${action.href}"`);
  });
}

let cached: Content | undefined;

export function getContent(): Content {
  if (process.env.NODE_ENV !== "production") return loadContent();
  return (cached ??= loadContent());
}
