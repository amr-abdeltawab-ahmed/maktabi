import { z } from "zod";

const text = z.string().min(1);
const id = z.string().regex(/^[a-z0-9-]+$/, "use lowercase letters, digits and dashes");
const url = z.url({ protocol: /^https?$/ });
const month = z.string().regex(/^\d{4}(-\d{2}){0,2}$/, "use YYYY, YYYY-MM or YYYY-MM-DD");
const image = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, "use a name from content/images.json");
const obj = z.strictObject;

export const siteSchema = obj({
  showPlaceholders: z.boolean(),
  title: text,
  description: text,
  url,
  room: obj({ greeting: text, tabletGreeting: text, phoneGreeting: text, currentWork: text, terminalPrompt: text, terminalLink: text }),
  messages: obj({
    introTitle: text, introText: text, introPrimary: text, introSkip: text, welcomeBack: text,
    loadingTitle: text, saverTitle: text, saverText: text, saverLoad: text,
    fallbackTitle: text, fallbackText: text, fallbackRetry: text, retryFailed: text, notFoundTitle: text, notFoundText: text,
  }),
  pages: z.record(z.enum(["projects", "system-design", "skills", "open-source", "about", "desk", "experience", "achievements", "coffee", "contact", "recruiter"]), obj({ title: text, intro: text })),
});

export const profileSchema = obj({
  name: text, shortName: text, role: text, title: text, city: text, location: text,
  email: z.email(),
  links: z.array(obj({ id: z.enum(["github", "linkedin", "website"]), label: text, url })),
  cv: z.union([z.string().startsWith("/"), url], { error: 'use null, a file in public such as "/cv.pdf", or a full https URL' }).nullable(),
  availability: text.optional(),
  portrait: image,
  portraitAlt: text,
  summary: text,
  about: obj({ greeting: text, intro: text, invite: text, story: text, storyShort: text, howIWork: text, heading: text, interests: text, away: text.optional() }),
});

const vector = z.tuple([z.number(), z.number(), z.number()]);
const camera = obj({ position: vector, target: vector, fov: z.number(), shift: z.number().optional(), travel: z.number().optional() });
const point = { x: z.number().min(0).max(100), y: z.number().min(0).max(100) };

const zoneSchema = obj({
  id, route: z.string().startsWith("/").optional(), label: text, hint: text.optional(),
  mesh: text.optional(),
  picture: image.optional(),
  pictureAlt: text.optional(),
  surface: z.enum(["panel", "in-object", "page"]),
  phoneView: z.enum(["sheet", "header", "close", "none"]).optional(),
  focus: obj({ phone: z.number(), land: z.number() }).optional(),
  lamp: obj({ ...point, side: z.enum(["top", "bottom", "left"]) }),
  phoneLamp: obj(point).optional(),
  showOn: z.array(z.enum(["tab", "land"])).optional(),
  pinnedOn: z.array(z.enum(["desk", "tab", "land", "phone"])).optional(),
  camera: camera.optional(),
  previous: id.optional(),
  next: id.optional(),
}).refine((zone) => (zone.id === "gallery" ? !zone.route && !zone.hint : zone.route && zone.hint),
  { path: ["route"], message: 'every zone needs route and hint, except "gallery", which takes them from the featured project' });

export const officeSchema = obj({
  office: obj({ picture: obj({ night: image, day: image, alt: text }), camera }),
  phone: obj({ picture: obj({ night: image, day: image.optional(), alt: text }), camera }),
  zones: z.array(zoneSchema),
});

export const experienceSchema = z.array(obj({
  id, company: text, role: text,
  type: z.enum(["full-time", "part-time", "self-employed", "education"]),
  from: month,
  to: month.nullable(),
  work: z.array(text),
  tech: z.array(id),
  project: id.optional(),
  summary: text,
  decision: text.optional(),
}));

export const skillsSchema = obj({
  skills: z.array(obj({ id, name: text })),
  groups: z.array(obj({
    id, name: text,
    shelf: z.number().int().min(0).max(4),
    rows: z.array(obj({ skills: z.array(id).optional(), name: text.optional(), note: text.optional() })
      .refine((row) => row.skills || row.name, "needs skills or name")),
  })).min(1),
});

const repository = obj({
  id, name: text, url, visibility: text, description: text, language: text,
  stars: z.union([z.number(), text]).nullable(),
  forks: z.union([z.number(), text]).nullable(),
  docs: url.nullable(),
});

export const openSourceSchema = obj({
  countsNote: text,
  profileUrl: url,
  repositories: z.array(repository),
  libraries: z.array(repository),
  contributions: z.array(repository),
});

export const achievementsSchema = z.array(obj({
  slug: id, title: text, subtitle: text,
  date: month.nullable(),
  text,
  frame: obj({ title: text, text, ...point, w: z.number(), h: z.number() }),
  action: obj({ label: text, href: z.string().startsWith("/") }),
  certificate: obj({
    facts: z.array(obj({ label: text, value: text })),
    text,
    image: image.nullable(),
    url: url.nullable(),
  }).optional(),
}));

export const deskSchema = z.array(obj({ label: text, text }));

export const coffeeSchema = z.array(obj({ id, name: text, tagline: text, lines: z.array(text).min(1) }));

export const projectSchema = obj({
  slug: id,
  order: z.number(),
  title: text,
  shortTitle: text.optional(),
  kind: text,
  eyebrow: text.optional(),
  categories: z.array(z.enum(["featured", "pro", "personal", "open", "lab"])),
  featured: z.boolean().optional(),
  tagline: text,
  taglineShort: text.optional(),
  summary: text,
  description: text.optional(),
  blurb: text.optional(),
  tech: z.array(id),
  cover: image.nullable(),
  coverNote: text.optional(),
  coverAlt: text.optional(),
  links: obj({ repo: url.nullable(), demo: url.nullable() }),
  experience: id.nullable(),
  facts: z.array(obj({ label: text, value: text })).optional(),
  overview: text.optional(),
  problem: text.optional(),
  problemNote: text.optional(),
  solution: text.optional(),
  myPart: text.optional(),
  architecture: z.array(obj({ name: text, detail: text })).optional(),
  features: z.array(text).optional(),
  decisions: z.array(obj({ title: text, text })).optional(),
  screens: z.array(obj({ title: text, image: image.nullable() })).optional(),
  diagram: id.optional(),
  related: z.array(id),
});

export const systemDesignSchema = obj({
  id,
  order: z.number(),
  tab: text,
  title: text,
  note: text,
  project: id.optional(),
  summary: text.optional(),
  searchTitle: text.optional(),
  selected: id.optional(),
  nodes: z.array(obj({
    id, label: text, sub: text.optional(),
    x: z.number(), y: z.number(), w: z.number(), h: z.number(),
    tone: z.enum(["ink", "teal", "amber"]),
    note: text,
  })).optional(),
  edges: z.array(obj({ from: id, to: id, label: text.optional(), dashed: z.boolean().optional(), tone: z.enum(["ink", "amber"]).optional() })).optional(),
  cases: z.array(obj({ title: text, text, project: id })).optional(),
});

/** A zone as the app sees it: content.ts has filled in the featured project's lamp. */
export type Zone = z.infer<typeof zoneSchema> & { route: string; hint: string };
export type Office = Omit<z.infer<typeof officeSchema>, "zones"> & { zones: Zone[] };
export type Role = z.infer<typeof experienceSchema>[number];
export type OpenSource = z.infer<typeof openSourceSchema>;
export type Achievement = z.infer<typeof achievementsSchema>[number];
export type Cup = z.infer<typeof coffeeSchema>[number];
export type Project = z.infer<typeof projectSchema>;
export type SystemDesign = z.infer<typeof systemDesignSchema>;
