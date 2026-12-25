import type { IconName } from "@/components/ui/Icon";

export type NavItem = { href: string; label: string; icon: IconName; short?: string; phone?: string };

/** Groups are separated by a line in the rail. */
export const navGroups: NavItem[][] = [
  [{ href: "/", label: "Office", icon: "home" }],
  [
    { href: "/projects/", label: "Projects", icon: "code", phone: "Work" },
    { href: "/system-design/", label: "System design", short: "Design", icon: "board" },
    { href: "/skills/", label: "Skills", icon: "books" },
    { href: "/open-source/", label: "Open source", icon: "branch" },
  ],
  [
    { href: "/about/", label: "About me", short: "About", icon: "user" },
    { href: "/experience/", label: "Experience", short: "Career", icon: "briefcase" },
    { href: "/achievements/", label: "Achievements", icon: "award" },
    { href: "/desk/", label: "My desk", icon: "desk" },
  ],
  [{ href: "/contact/", label: "Contact", icon: "mail" }],
];

export function activeHref(pathname: string, items: NavItem[]) {
  const path = `${pathname.replace(/\/+$/, "")}/`;
  return items
    .filter((i) => path === i.href || (i.href !== "/" && path.startsWith(i.href)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
