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
import { surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { SectionHeading } from "../components/section-heading";

export function FaqSection() {
  const { t: tFaq } = useSiteCopy("faq");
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
    <>
      <SectionHeading
        level={1}
        title={tFaq("title")}
        subtitle={tFaq("subtitle")}
        eyebrow={tFaq("eyebrow")}
      />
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
      <Accordion type="single" collapsible className="grid gap-3">
        {publishedFaq.map((item) => (
          <AccordionItem
            value={item.id}
            key={item.id}
            className={cn(
              surface,
              "px-5 transition-colors hover:border-brand-gold/40 data-[state=open]:border-brand-gold/50 sm:px-6",
            )}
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
      {publishedFaq.length === 0 && (
        <p className="mt-6 text-center text-sm text-muted-foreground">{tFaq("noResults")}</p>
      )}
    </>
  );
}
