import type { ComponentType } from "preact";

export type Lang = "en" | "id";

export type ToolCategory =
  | "image"
  | "pdf"
  | "finance"
  | "network"
  | "developer"
  | "productivity";

export interface ToolMeta {
  slug: string;
  category: ToolCategory;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  tags: string[];
  contributor?: string;
}

export interface ToolModule {
  meta: ToolMeta;
  Component: ComponentType<{ lang: Lang }>;
}
