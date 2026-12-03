export interface DocPage {
  slug: string;
  section: string;
  sectionTitle: string;
  title: string;
  content: string;
}

export interface DocSection {
  id: string;
  title: string;
  pages: DocPage[];
}

const rawModules = import.meta.glob(
  ["/../README.md", "/../0[1-5]-*/*.md"],
  { query: "?raw", import: "default", eager: true }
) as Record<string, string>;

const SECTION_LABELS: Record<string, string> = {
  "00-overview": "Overview",
  "01-getting-started": "1. Getting Started",
  "02-language-guide": "2. Language Guide",
  "03-simulation-and-calibration": "3. Simulation & Calibration",
  "04-tooling-and-ecosystem": "4. Tooling & Ecosystem",
  "05-cookbook": "5. Cookbook",
};

function extractTitle(markdown: string, fallback: string): string {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function normalizeSlug(rawPath: string): string {
  return rawPath.replace(/^\/\.\.\//, "").replace(/^\.\.\//, "");
}

export const DOC_PAGES: DocPage[] = Object.entries(rawModules)
  .map(([path, content]) => {
    const slug = normalizeSlug(path);
    const parts = slug.split("/");
    const section = parts.length > 1 ? parts[0] : "00-overview";
    const sectionTitle = SECTION_LABELS[section] ?? section;
    const title = extractTitle(content, slug);
    return { slug, section, sectionTitle, title, content };
  })
  .sort((a, b) => {
    if (a.slug === "README.md") return -1;
    if (b.slug === "README.md") return 1;
    return a.slug.localeCompare(b.slug);
  });

export const DOC_SECTIONS: DocSection[] = Array.from(
  DOC_PAGES.reduce((map, page) => {
    const list = map.get(page.section) ?? [];
    list.push(page);
    map.set(page.section, list);
    return map;
  }, new Map<string, DocPage[]>())
).map(([id, pages]) => ({
  id,
  title: SECTION_LABELS[id] ?? id,
  pages,
}));

export function resolveRelativeSlug(currentSlug: string, href: string): string | null {
  if (!href || /^(https?:|mailto:|#)/.test(href)) return null;
  const [cleanHref] = href.split("#");
  if (!cleanHref) return null;
  const baseDir = currentSlug.includes("/")
    ? currentSlug.split("/").slice(0, -1)
    : [];
  const stack = [...baseDir];
  for (const segment of cleanHref.split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") {
      stack.pop();
    } else {
      stack.push(segment);
    }
  }
  const candidate = stack.join("/");
  return DOC_PAGES.some((p) => p.slug === candidate) ? candidate : null;
}

export interface TocHeading {
  level: 2 | 3;
  text: string;
  id: string;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  let inCodeFence = false;
  for (const line of markdown.split("\n")) {
    if (line.trim().startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;
    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/`([^`]+)`/g, "$1").trim();
    headings.push({ level, text, id: slugifyHeading(text) });
  }
  return headings;
}
