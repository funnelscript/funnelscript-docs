import { useCallback, useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import {
  DOC_PAGES,
  DOC_SECTIONS,
  extractHeadings,
  resolveRelativeSlug,
} from "./docs-registry";
import { CodeBlock } from "./components/CodeBlock";
import { SearchModal } from "./components/SearchModal";

function getSlugFromHash(): string {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [slug] = raw.split("#");
  if (slug && DOC_PAGES.some((p) => p.slug === slug)) {
    return slug;
  }
  return "README.md";
}

export function App() {
  const [activeSlug, setActiveSlug] = useState<string>(getSlugFromHash);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem("clean-slate-theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("clean-slate-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    const onHashChange = () => setActiveSlug(getSlugFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigate = useCallback((slug: string) => {
    window.location.hash = `#/${slug}`;
    setActiveSlug(slug);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const currentIndex = useMemo(
    () => DOC_PAGES.findIndex((p) => p.slug === activeSlug),
    [activeSlug]
  );
  const currentPage = DOC_PAGES[currentIndex] ?? DOC_PAGES[0] ?? {
    slug: "README.md",
    section: "00-overview",
    sectionTitle: "Overview",
    title: "Documentation",
    content: "# Documentation\n\nNo documentation pages loaded.",
  };
  const prevPage = currentIndex > 0 ? DOC_PAGES[currentIndex - 1] : null;
  const nextPage =
    currentIndex >= 0 && currentIndex < DOC_PAGES.length - 1
      ? DOC_PAGES[currentIndex + 1]
      : null;

  const headings = useMemo(
    () => extractHeadings(currentPage.content),
    [currentPage.content]
  );

  const sidebarContent = (
    <nav aria-label="Documentation navigation" className="space-y-6 py-4">
      {DOC_SECTIONS.map((section) => (
        <div key={section.id}>
          <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            {section.title}
          </h3>
          <ul className="space-y-0.5">
            {section.pages.map((page) => {
              const isActive = page.slug === currentPage.slug;
              return (
                <li key={page.slug}>
                  <button
                    type="button"
                    onClick={() => navigate(page.slug)}
                    className={`w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors ${
                      isActive
                        ? "bg-[var(--sidebar-accent)] font-semibold text-[var(--sidebar-primary)]"
                        : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]/60"
                    }`}
                  >
                    {page.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--muted)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => navigate("README.md")}
              className="flex items-center gap-2 font-semibold tracking-tight text-[var(--foreground)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--primary)] text-[var(--primary-foreground)]">
                <BookOpen className="h-4 w-4" />
              </span>
              <span>FunnelScript</span>
              <span className="rounded-full border border-[var(--border)] bg-[var(--muted)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--muted-foreground)]">
                v1.0.0
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--muted)] px-3 py-1.5 text-xs text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--foreground)]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search docs...</span>
              <kbd className="hidden rounded border border-[var(--border)] bg-[var(--card)] px-1.5 py-0.5 text-[10px] sm:inline">
                ⌘K
              </kbd>
            </button>

            <a
              href="https://github.com/funnelscript/funnelscript"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)] sm:inline-flex"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle color theme"
              className="rounded-md border border-[var(--border)] bg-[var(--card)] p-1.5 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Documentation Layout */}
      <div className="mx-auto flex max-w-7xl gap-8 px-4 sm:px-6">
        {/* Desktop Left Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[var(--sidebar-border)] bg-[var(--sidebar)]/40 pr-3 lg:block">
          <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto">
            {sidebarContent}
          </div>
        </aside>

        {/* Article Content */}
        <main className="min-w-0 flex-1 py-8 lg:py-10">
          <div className="mb-4 text-xs font-medium uppercase tracking-wider text-[var(--primary)]">
            {currentPage.sectionTitle}
          </div>

          <article className="docs-prose max-w-3xl">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSlug]}
              components={{
                code({ className, children, ...props }) {
                  const isBlock =
                    Boolean(className) || String(children).includes("\n");
                  if (isBlock) {
                    return <CodeBlock className={className}>{children}</CodeBlock>;
                  }
                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
                a({ href, children, ...props }) {
                  const targetSlug = href
                    ? resolveRelativeSlug(currentPage.slug, href)
                    : null;
                  if (targetSlug) {
                    return (
                      <a
                        href={`#/${targetSlug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(targetSlug);
                        }}
                      >
                        {children}
                      </a>
                    );
                  }
                  const isExternal = href && /^https?:\/\//.test(href);
                  return (
                    <a
                      href={href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noreferrer" : undefined}
                      {...props}
                    >
                      {children}
                    </a>
                  );
                },
              }}
            >
              {currentPage.content}
            </ReactMarkdown>
          </article>

          {/* Previous / Next Footer Navigation */}
          <footer className="mt-12 grid max-w-3xl grid-cols-1 gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-2">
            {prevPage ? (
              <button
                type="button"
                onClick={() => navigate(prevPage.slug)}
                className="flex flex-col items-start rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--primary)]"
              >
                <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous
                </span>
                <span className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                  {prevPage.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextPage && (
              <button
                type="button"
                onClick={() => navigate(nextPage.slug)}
                className="flex flex-col items-end rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-4 text-right transition-colors hover:border-[var(--primary)]"
              >
                <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                  {nextPage.title}
                </span>
              </button>
            )}
          </footer>
        </main>

        {/* Desktop Right Table of Contents */}
        <aside className="hidden w-56 shrink-0 xl:block">
          <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto py-8">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              On this page
            </h4>
            <ul className="space-y-1.5 border-l border-[var(--border)] pl-3 text-xs">
              {headings.map((h) => (
                <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                  <a
                    href={`#${h.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document
                        .getElementById(h.id)
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="block text-[var(--muted-foreground)] transition-colors hover:text-[var(--primary)]"
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile documentation navigation"
        >
          <div
            className="h-full w-72 overflow-y-auto border-r border-[var(--sidebar-border)] bg-[var(--sidebar)] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold">Navigation</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="rounded p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={navigate}
      />
    </div>
  );
}

export default App;
