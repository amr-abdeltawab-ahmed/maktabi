import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

const site = JSON.parse(readFileSync("content/site.json", "utf8"));

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_SHOW_PLACEHOLDERS: String(site.showPlaceholders) },
};

export default config;
