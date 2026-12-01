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
  const { t: tFaq, locale } = useSiteCopy("faq");
  const [query, setQuery] = useState("");
  const publishedFaq = getPublishedFaq().filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      tFaq(`items.${item.id}.q`).toLowerCase().includes(q) ||
      tFaq(`items.${item.id}.a`).toLowerCase().includes(q)
    );
  });
  return (
    <Section
      id="faq"
      reveal
      exactClassName={cn(
        "scroll-mt-24 bg-muted/50",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
      containerClassName="mx-auto w-full max-w-6xl max-w-4xl px-4 sm:px-6 lg:px-0"
    >
      <SectionHeading
        level={standalone ? 1 : 2}
        title={tFaq("title")}
        subtitle={tFaq("subtitle")}
        eyebrow={tFaq("eyebrow")}
      />
      {standalone && (
        <div className="mb-6">
          <label htmlFor="faq-search" className="sr-only">
            {tFaq("search")}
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
              placeholder={tFaq("search")}
              className="h-11 bg-background ps-9"
            />
          </div>
        </div>
      )}
      <Accordion type="single" collapsible className="w-full space-y-3">
        {publishedFaq.map((item) => (
          <AccordionItem
            value={item.id}
            key={item.id}
            className="rounded-2xl border border-border/80 bg-card px-5 shadow-soft transition-all duration-300 hover:border-brand-gold/40 hover:shadow-lift data-[state=open]:border-brand-gold/50 data-[state=open]:shadow-lift sm:px-6"
          >
            <AccordionTrigger className="py-5 text-start text-base font-semibold hover:no-underline [&[data-state=open]]:text-brand-gold">
              {tFaq(`items.${item.id}.q`)}
            </AccordionTrigger>
            <AccordionContent className="max-w-3xl pb-5 text-sm leading-7 text-muted-foreground">
              {tFaq(`items.${item.id}.a`)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {standalone && publishedFaq.length === 0 && (
        <p className="mt-6 text-center text-sm text-muted-foreground">{tFaq("noResults")}</p>
      )}
    </Section>
  );
}
