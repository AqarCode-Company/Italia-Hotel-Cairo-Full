import { useState } from "react";
import { Search } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { getPublishedFaq } from "@/data/faq";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context";
import { Section } from "../components/section";
import { SectionHeading } from "../components/section-heading";

export function FaqSection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const [query, setQuery] = useState("");
  const publishedFaq = getPublishedFaq().filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return item.q[locale].toLowerCase().includes(q) || item.a[locale].toLowerCase().includes(q);
  });
  return (
    <Section
      id="faq"
      reveal
      exactClassName={cn(
        "scroll-mt-24 bg-muted/50",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
      containerClassName="hotel-container max-w-4xl px-4 sm:px-6 lg:px-0"
    >
      <SectionHeading
        level={standalone ? 1 : 2}
        title={t("sections.faq.title")}
        subtitle={t("sections.faq.subtitle")}
        eyebrow={t("sections.faq.eyebrow")}
      />
      {standalone && (
        <div className="mb-6">
          <label htmlFor="faq-search" className="sr-only">
            {t("faq.search")}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="faq-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("faq.search")}
              className="h-11 bg-background ps-9"
            />
          </div>
        </div>
      )}
      <Accordion type="single" collapsible className="w-full border-t border-border">
        {publishedFaq.map((item) => (
          <AccordionItem value={item.id} key={item.id} className="border-b border-border">
            <AccordionTrigger className="py-5 text-start text-base font-semibold hover:no-underline">
              {item.q[locale]}
            </AccordionTrigger>
            <AccordionContent className="max-w-3xl pb-5 text-sm leading-7 text-muted-foreground">
              {item.a[locale]}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {standalone && publishedFaq.length === 0 && (
        <p className="mt-6 text-center text-sm text-muted-foreground">{t("faq.noResults")}</p>
      )}
    </Section>
  );
}
