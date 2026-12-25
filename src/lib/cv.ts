export function cvLink(cv: string | null) {
  if (!cv) return { href: "/recruiter/" };
  if (cv.startsWith("/")) return { href: cv, download: true };
  return { href: cv, target: "_blank", rel: "noopener" };
}
