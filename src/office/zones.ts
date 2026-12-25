import type { Zone } from "@/lib/schema";

/** The zone a path belongs to. The office itself has none. */
export function zoneFor(pathname: string, zones: Zone[]) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return zones.find((z) => z.surface !== "page" && z.route === path);
}

export const zoneHref = (zone: Zone) => `${zone.route}/`;

// The same condition as the `phone` variant in globals.css.
export const phoneQuery = "(max-width: 743.98px) and (min-height: 500px), (max-width: 743.98px) and (orientation: portrait)";
