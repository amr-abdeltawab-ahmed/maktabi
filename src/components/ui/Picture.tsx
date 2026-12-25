import type { ComponentPropsWithoutRef } from "react";
import images from "@content/images.json";

type Props = { name: string; alt: string; sizes?: string } & Omit<ComponentPropsWithoutRef<"img">, "src" | "srcSet">;

export function imageSet(name: string) {
  const { widths } = images[name as keyof typeof images];
  return {
    src: `/images/${name}-${widths.at(-1)}.webp`,
    srcSet: widths.map((w) => `/images/${name}-${w}.webp ${w}w`).join(", "),
  };
}

export function Picture({ name, alt, sizes = "100vw", ...rest }: Props) {
  // Lazy, or every layout would download the pictures of the others.
  // A static export has no image optimiser; the sizes are made by tools/images.mjs.
  // eslint-disable-next-line @next/next/no-img-element
  return <img loading={rest.fetchPriority ? undefined : "lazy"} {...imageSet(name)} sizes={sizes} alt={alt} {...rest} />;
}
