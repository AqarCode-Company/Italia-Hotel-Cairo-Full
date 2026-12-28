import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type { PolicyItem, PolicyPageKey } from "@/data/policies";
import { getPolicyPage, isVisiblePagePath } from "@/lib/published";
import { surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { LtrValue } from "../components/ltr-value";
import { SectionHeading } from "../components/section-heading";
import { useSiteCopy } from "../site-context-hooks";

function isExternal(path: string): boolean {
  return path.startsWith("https://");
}

/**
 * One layout for every policy page. Sections that only hold facts share a
 * single card of label/value cells; sections with text share a single card of
 * paragraphs, numbered where the page describes steps.
 */
export function PolicyPage({
  pageKey,
  children,
}: {
  pageKey: PolicyPageKey;
  children?: ReactNode;
}) {
  const { t: tChrome, locale } = useSiteCopy("policies");
  const page = getPolicyPage(pageKey);
  const { t: tPage } = useTranslation(page?.namespace ?? "policies", { lng: locale });
  if (!page) return null;

  const related = page.related.filter((link) => isExternal(link.to) || isVisiblePagePath(link.to));
  const facts = page.sections.flatMap((section) =>
    section.hasBody ? [] : section.items.map((item) => ({ sectionId: section.id, item })),
  );
  const texts = page.sections.filter((section) => section.hasBody);
  const TextList = page.numbered ? "ol" : "div";
  const TextItem = page.numbered ? "li" : "section";

  const cell = (sectionId: string, item: PolicyItem, className: string) => {
    const key = `pages.${page.id}.sections.${sectionId}.items.${item.id}`;
    return (
      <div key={item.id} className={className}>
        <dt className="text-sm text-muted-foreground">{tPage(`${key}.label`)}</dt>
        <dd className="mt-1.5 text-pretty font-medium leading-7">
          {item.value?.kind === "literal" ? (
            <LtrValue className="break-all">{item.value.text}</LtrValue>
          ) : (
            tPage(`${key}.value`)
          )}
        </dd>
      </div>
    );
  };

  return (
    <article>
      <SectionHeading
        level={1}
        eyebrow={tChrome("chrome.eyebrow")}
        title={tPage(`pages.${page.id}.title`)}
        subtitle={tPage(`pages.${page.id}.intro`)}
      />
      <div className="grid gap-6">
        {facts.length > 0 && (
          <dl className={cn(surface, "grid gap-px overflow-hidden bg-border sm:grid-cols-2")}>
            {facts.map(({ sectionId, item }) =>
              cell(sectionId, item, "bg-card p-5 sm:last:odd:col-span-2 md:p-6"),
            )}
          </dl>
        )}
        {texts.length > 0 && (
          <TextList className={cn(surface, "divide-y divide-border px-5 md:px-8")}>
            {texts.map((section, index) => (
              <TextItem
                key={section.id}
                id={`${page.id}-${section.id}`}
                className="flex scroll-mt-25 gap-4 py-6 md:gap-5 md:py-7"
              >
                {page.numbered && (
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary"
                  >
                    {index + 1}
                  </span>
                )}
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-semibold">
                    {tPage(`pages.${page.id}.sections.${section.id}.title`)}
                  </h2>
                  <p className="mt-2 max-w-prose text-pretty text-sm leading-7 text-muted-foreground">
                    {tPage(`pages.${page.id}.sections.${section.id}.body`)}
                  </p>
                  {section.items.length > 0 && (
                    <dl className="mt-4">
                      {section.items.map((item) => cell(section.id, item, "text-sm"))}
                    </dl>
                  )}
                </div>
              </TextItem>
            ))}
          </TextList>
        )}
        {children}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild className="h-11 rounded-full px-5">
          <Link to="/contact">{tChrome("chrome.contactCta")}</Link>
        </Button>
        {related.map((link) => (
          <Button key={link.to} asChild variant="outline" className="h-11 rounded-full px-5">
            <a
              href={link.to}
              {...(isExternal(link.to) ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {tChrome(`related.${link.labelKey}`)}
            </a>
          </Button>
        ))}
      </div>
    </article>
  );
}
