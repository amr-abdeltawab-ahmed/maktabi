"use client";

import { usePathname } from "next/navigation";
import { cvLink } from "@/lib/cv";
import { Button, type ButtonProps } from "./Button";

type Props = Omit<ButtonProps, "href" | "children"> & { cv: string | null; children?: string };

/** Every CV button. Without a CV file it leads to the recruiter view, where it prints the page. */
export function CvButton({ cv, children = "Download CV", ...rest }: Props) {
  const pathname = usePathname();
  const printing = !cv && pathname.startsWith("/recruiter");
  return (
    <Button icon="download" {...rest} {...(printing ? { onClick: () => window.print() } : cvLink(cv))}>
      {children}
    </Button>
  );
}
