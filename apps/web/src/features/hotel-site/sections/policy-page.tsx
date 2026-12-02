import { Link } from "@tanstack/react-router";
import { hotel } from "@/data/hotel";
import { policyMode, showTeam, type PolicyPageKey } from "@/data/policies";
import { getTeamMemberName, team } from "@/data/team";
import { publicValue } from "@/data/types";
import { getPolicyPage, getPublishedPolicies } from "@/lib/published";
import { useSiteCopy } from "../site-context-hooks";
import { useTranslation } from "react-i18next";
import { Container } from "../components/container";
import { DraftBanner } from "../components/draft-banner";
import { PolicyPlaceholder } from "../components/policy-placeholder";
import { RevealItem } from "../components/reveal";

function isExternal(path: string): boolean {
  return path.startsWith("http://") || path.startsWith("https://");
}

export function PolicyPage({ pageKey }: { pageKey: PolicyPageKey }) {
  const { t: tChrome, locale } = useSiteCopy("policies");
  const { t: tA11y } = useSiteCopy("a11y");
  const page = getPolicyPage(policyMode, pageKey);
  const { t: tPage } = useTranslation(page?.namespace ?? "policies", { lng: locale });
  if (!page) return null;

  const publishedPaths = new Set(getPublishedPolicies(policyMode).map((item) => item.path));
  const related = page.related.filter((link) => isExternal(link.to) || publishedPaths.has(link.to));
  const visibleSections = page.sections.filter(
    (section) => section.id !== "team" || showTeam[policyMode],
  );
  const showToc = visibleSections.length > 4;

  return (
    <div className="bg-background">
      {policyMode === "demo" && <DraftBanner />}
      <article className="pb-16 pt-24 md:pb-24 md:pt-28">
        <Container>
          <header className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal">
              {tChrome("chrome.eyebrow")}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-foreground md:text-5xl">
              {tPage(`pages.${page.id}.title`)}
            </h1>
            <p className="mt-4 max-w-prose text-sm leading-7 text-muted-foreground md:text-base">
              {tPage(`pages.${page.id}.intro`)}
            </p>
            {policyMode === "demo" && (
              <p className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{tChrome("chrome.updated")}:</span>
                <PolicyPlaceholder />
              </p>
            )}
          </header>

          {showToc && (
            <nav
              aria-label={tA11y("policySections")}
              className="mt-8 max-w-3xl rounded-xl border border-border bg-muted/40 p-4"
            >
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground rtl:tracking-normal">
                {tChrome("chrome.toc")}
              </p>
              <ol className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {visibleSections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${page.id}-${section.id}`}
                      className="inline-flex min-h-11 items-center text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
                    >
                      {index + 1}. {tPage(`pages.${page.id}.sections.${section.id}.title`)}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="mt-8 grid gap-6 md:gap-8">
            {visibleSections.map((section, index) => (
              <RevealItem key={section.id} index={index}>
                <section
                  id={`${page.id}-${section.id}`}
                  className="scroll-mt-32 rounded-xl border border-border bg-card p-6 shadow-soft transition-shadow duration-300 hover:shadow-lift md:p-8"
                >
                  <h2 className="font-display text-2xl font-semibold text-foreground">
                    {tPage(`pages.${page.id}.sections.${section.id}.title`)}
                  </h2>
                  {section.hasBody && (
                    <p className="mt-3 max-w-prose text-sm leading-7 text-muted-foreground">
                      {tPage(`pages.${page.id}.sections.${section.id}.body`)}
                    </p>
                  )}
                  {page.id === "about" &&
                    section.id === "stay" &&
                    publicValue(hotel.numberOfRooms) && (
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        {tPage("pages.about.sections.stay.roomCount", {
                          count: publicValue(hotel.numberOfRooms),
                        })}
                      </p>
                    )}
                  {page.id === "about" && section.id === "team" && showTeam[policyMode] && (
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                      {team
                        .filter((member) => member.name.status !== "unconfirmed")
                        .map((member) => (
                          <li key={member.id} className="rounded-lg border border-border p-4">
                            <p className="font-medium text-foreground">
                              {getTeamMemberName(member, locale)}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {tPage(`pages.about.sections.team.roles.${member.role}`)}
                            </p>
                          </li>
                        ))}
                    </ul>
                  )}
                  {section.items.length > 0 && (
                    <dl className="mt-5 divide-y divide-border border-t border-border">
                      {section.items.map((item) => {
                        let value: string | null = null;
                        if (item.value?.kind === "literal") value = item.value.text;
                        else if (item.value?.kind === "i18n")
                          value = tPage(
                            `pages.${page.id}.sections.${section.id}.items.${item.id}.value`,
                          );
                        return (
                          <div
                            key={item.id}
                            className="grid gap-1 py-3 sm:grid-cols-[1fr_1.1fr] sm:gap-6"
                          >
                            <dt className="text-sm font-medium text-foreground">
                              {tPage(
                                `pages.${page.id}.sections.${section.id}.items.${item.id}.label`,
                              )}
                            </dt>
                            <dd className="text-sm leading-6 text-muted-foreground">
                              {item.showPlaceholder ? <PolicyPlaceholder /> : value}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  )}
                </section>
              </RevealItem>
            ))}
          </div>

          <footer className="mt-12 flex flex-wrap items-center gap-3 border-t border-border pt-6">
            {related.map((link) => (
              <a
                key={link.to}
                href={link.to}
                {...(isExternal(link.to) ? { target: "_blank", rel: "noreferrer" } : {})}
                className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {tChrome(`related.${link.labelKey}`)}
              </a>
            ))}
            <Link
              to="/contact"
              className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {tChrome("chrome.contactCta")}
            </Link>
          </footer>
        </Container>
      </article>
    </div>
  );
}
