import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { addDays, differenceInCalendarDays, format, parseISO, startOfDay } from "date-fns";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Bath,
  BedDouble,
  Briefcase,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  CookingPot,
  Copy,
  Home,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Shirt,
  Snowflake,
  Star,
  Sun,
  Tv,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DatePicker } from "@/components/ui/date-picker";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ListboxSelect } from "@/components/ui/listbox-select";
import { Textarea } from "@/components/ui/textarea";
import { bookingRules } from "@/data/booking-rules";
import { getPublishedFaq } from "@/data/faq";
import { gallery, logo, photoByKey, type GalleryImage, type GalleryKind } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { featuredReviews, ratings } from "@/data/reviews";
import { type Room } from "@/data/rooms";
import { publicValue } from "@/data/types";
import { getConfirmedAmenities } from "@/data/amenities";
import { buildWhatsAppLink, getPublishedAmenities, getPublishedRooms } from "@/lib/hotel-content";
import { cn } from "@/lib/utils";
import { bookingUrl } from "@/lib/whatsapp";
import { useHotelSite, useSiteCopy } from "./site-context";

const navigation = [
  { id: "home", key: "home", to: "/" },
  { id: "rooms", key: "rooms", to: "/rooms" },
  { id: "amenities", key: "amenities", to: "/amenities" },
  { id: "gallery", key: "gallery", to: "/gallery" },
  { id: "location", key: "location", to: "/location" },
  { id: "reviews", key: "reviews", to: "/reviews" },
  { id: "faq", key: "faq", to: "/faq" },
  { id: "contact", key: "contact", to: "/contact" },
] as const;

const iconByName = {
  Wifi,
  Clock3,
  ShieldCheck,
  Snowflake,
  Tv,
  Bath,
  Coffee,
  UtensilsCrossed,
  CookingPot,
  Car,
  Briefcase,
  Shirt,
  Banknote,
} as const;

function useReveal(delay = 0) {
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (reduceMotion || !mounted) return {};
  return {
    initial: { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -10% 0px", amount: 0.08 },
    transition: {
      duration: 0.58,
      delay,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  };
}

function Section({
  id,
  children,
  className = "",
  muted = false,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  muted?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 py-14 md:py-20 lg:py-24",
        muted ? "bg-muted/50" : "bg-background",
        className,
      )}
    >
      <div className="hotel-container px-4 sm:px-6 lg:px-0">{children}</div>
    </section>
  );
}

function SectionHeading({
  title,
  subtitle,
  eyebrow,
  level = 2,
  inverse = false,
  className = "",
}: {
  title: string;
  subtitle: string;
  eyebrow: string;
  level?: 1 | 2;
  inverse?: boolean;
  className?: string | undefined;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className={cn("mx-auto mb-10 max-w-2xl text-center md:mb-12", className)}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
        {eyebrow}
      </p>
      <Heading
        className={cn(
          "font-display text-4xl font-semibold leading-tight md:text-5xl",
          inverse ? "text-secondary-foreground" : "text-foreground",
        )}
      >
        {title}
      </Heading>
      <p
        className={cn(
          "mx-auto mt-4 max-w-prose text-sm leading-7 md:text-base",
          inverse ? "text-secondary-foreground/75" : "text-muted-foreground",
        )}
      >
        {subtitle}
      </p>
    </div>
  );
}

/** Reuses a gallery photo in context, so every vendored image has a real job. */
function EditorialPhoto({
  imageKey,
  className = "",
  imgClassName = "",
}: {
  imageKey: string;
  className?: string;
  imgClassName?: string;
}) {
  const { locale } = useSiteCopy();
  const photo = photoByKey(imageKey);
  if (!photo) return null;
  return (
    <figure role="img" aria-label={photo.alt[locale]} className={className}>
      <img
        src={photo.url}
        alt=""
        width="1200"
        height="800"
        loading="lazy"
        decoding="async"
        className={imgClassName}
      />
    </figure>
  );
}

function LogoLockup({ compact = false }: { compact?: boolean }) {
  const { t, locale } = useSiteCopy();
  return (
    <Link to="/" className="inline-flex min-w-0 items-center gap-3" aria-label={t("aria.logo")}>
      <img
        className="h-11 w-11 shrink-0 rounded-full object-cover"
        src={logo.url}
        alt={logo.alt[locale]}
        width="44"
        height="44"
      />
      <span className="min-w-0">
        <span className="block truncate font-display text-lg font-bold leading-none text-foreground">
          {hotel.name}
        </span>
        {!compact && (
          <span className="mt-1 block truncate text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {t("footer.locationLabel")}
          </span>
        )}
      </span>
    </Link>
  );
}

function LanguageButton() {
  const { t, locale } = useSiteCopy();
  const { setLocale } = useHotelSite();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="rounded-full border-border bg-background/70 px-3"
      aria-label={t("aria.languageToggle")}
      onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
    >
      {t("nav.switchLanguage")}
    </Button>
  );
}

function ThemeButton() {
  const { t } = useSiteCopy();
  const { resolvedTheme, toggleTheme } = useHotelSite();
  const Icon = resolvedTheme === "dark" ? Sun : Moon;
  const label = resolvedTheme === "dark" ? t("theme.switchToLight") : t("theme.switchToDark");
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className="rounded-full border-border bg-background/70"
      aria-label={label}
      title={label}
      onClick={(event) => toggleTheme(event.currentTarget)}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

export function SiteHeader() {
  const { t, locale } = useSiteCopy();
  const [open, setOpen] = useState(false);

  return (
    <header className="glass-header sticky top-0 z-40 border-b border-border/70">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t("nav.skip")}
      </a>
      <div className="hotel-container flex h-[4.75rem] items-center justify-between gap-3 px-4 sm:px-6 lg:px-0">
        <LogoLockup />
        <nav className="hidden items-center gap-5 lg:flex" aria-label={t("aria.mainNavigation")}>
          {navigation.slice(1).map((item) => (
            <Link
              key={item.id}
              to={item.to}
              className="nav-link whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-primary"
              activeProps={{
                className: "nav-link whitespace-nowrap text-sm font-semibold text-primary",
              }}
              activeOptions={{ exact: true }}
            >
              {t(`nav.${item.key}`)}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 sm:flex">
            <LanguageButton />
            <ThemeButton />
          </div>
          <Button asChild size="sm" className="hidden rounded-full px-4 lg:inline-flex">
            <Link to="/contact" aria-label={t("nav.book")}>
              {t("nav.book")}
            </Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full lg:hidden"
                aria-label={t("nav.openMenu")}
              >
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side={locale === "ar" ? "right" : "left"}
              dir={locale === "ar" ? "rtl" : "ltr"}
              className="w-[min(88vw,24rem)] overflow-y-auto"
            >
              <SheetHeader className="border-b border-border pb-5 text-start">
                <SheetTitle>
                  <LogoLockup compact />
                </SheetTitle>
                <p className="text-sm text-muted-foreground">{t("nav.menuTitle")}</p>
              </SheetHeader>
              <nav className="grid gap-1 py-5" aria-label={t("aria.mainNavigation")}>
                {navigation.map((item) => (
                  <Link
                    key={item.id}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                    activeProps={{
                      className: "rounded-md bg-muted px-3 py-3 text-sm font-semibold text-primary",
                    }}
                    activeOptions={{ exact: true }}
                  >
                    {t(`nav.${item.key}`)}
                  </Link>
                ))}
              </nav>
              <div className="flex items-center gap-2 border-t border-border pt-5">
                <LanguageButton />
                <ThemeButton />
                <Button asChild className="ms-auto rounded-full">
                  <Link to="/contact" onClick={() => setOpen(false)}>
                    {t("nav.book")}
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function HeroSection() {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  // Building exterior image rights are unconfirmed; use a confirmed room photo.
  const heroPhoto =
    photoByKey("room-triple") ?? gallery.find((g) => g.kind === "room") ?? gallery[0];
  const google = ratings.find((r) => r.platform === "Google" && r.status === "verified");
  const booking = ratings.find((r) => r.platform === "Booking.com" && r.status === "verified");
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const bookingLink = whatsapp
    ? buildWhatsAppLink(whatsapp, t("booking.whatsappPrefill"))
    : "/contact";

  if (!heroPhoto) return null;
  return (
    <section
      id="home"
      className="hero relative isolate flex min-h-[38rem] items-center overflow-hidden md:min-h-[44rem]"
    >
      <img
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        src={heroPhoto.url}
        alt={heroPhoto.alt[locale]}
        width="1920"
        height="1080"
        fetchPriority="high"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/35 to-black/65 md:bg-gradient-to-r md:from-black/75 md:via-black/40 md:to-black/25" />
      <div className="hotel-container grid items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.65fr)] md:py-28 lg:px-0">
        <motion.div {...reveal} className="max-w-2xl text-hero-foreground">
          <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-hero-muted">
            <span className="h-px w-8 bg-brand-gold" />
            {t("hero.eyebrow")}
          </p>
          <h1 className="font-display max-w-xl text-5xl font-semibold leading-[0.98] md:text-7xl">
            {t("hero.title")}
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-hero-muted md:text-lg">
            {hotel.summary[locale]}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full px-6 shadow-gold">
              <a
                href={bookingLink}
                target={whatsapp ? "_blank" : undefined}
                rel={whatsapp ? "noreferrer" : undefined}
              >
                {t("hero.ctaPrimary")}
                <ArrowRight className="rtl-flip" aria-hidden="true" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-hero-foreground/50 bg-background/10 px-6 text-hero-foreground hover:bg-background/20 hover:text-hero-foreground"
            >
              <Link to="/rooms">{t("hero.ctaSecondary")}</Link>
            </Button>
          </div>
        </motion.div>
        <div className="mt-10 flex flex-wrap gap-3 md:mt-0 md:justify-end md:self-end">
          {google && (
            <div className="glass-rating min-w-44 rounded-xl border border-hero-foreground/30 bg-black/20 px-5 py-4 text-hero-foreground shadow-soft backdrop-blur-md">
              <div className="flex items-center gap-2 text-brand-gold">
                <Star className="size-4 fill-current" aria-hidden="true" />
                <span className="text-xl font-semibold">
                  {google.score.toFixed(1)}
                  <span className="text-sm">/{google.outOf}</span>
                </span>
              </div>
              <p className="mt-1 text-xs text-hero-muted">{t("hero.google")}</p>
              {google.reviewCount !== null && (
                <p className="mt-1 text-xs text-hero-muted">
                  {t("reviews.reviewCount", { count: google.reviewCount })}
                </p>
              )}
            </div>
          )}
          {booking && (
            <div className="glass-rating min-w-44 rounded-xl border border-hero-foreground/30 bg-black/20 px-5 py-4 text-hero-foreground shadow-soft backdrop-blur-md">
              <p className="font-display text-3xl font-semibold text-brand-gold">
                {booking.score.toFixed(1)}
                <span className="text-base">/{booking.outOf}</span>
              </p>
              <p className="mt-1 text-xs text-hero-muted">{t("hero.bookingAward")}</p>
            </div>
          )}
        </div>
      </div>
      <Link
        to="/rooms"
        className="absolute bottom-7 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-hero-muted md:flex"
        aria-label={t("hero.scroll")}
      >
        <span>{t("hero.scroll")}</span>
        <ArrowDown className="size-4 animate-bounce" aria-hidden="true" />
      </Link>
    </section>
  );
}

export function HomeOverview() {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const rooms = getPublishedRooms().slice(0, 2);
  const highlights = getConfirmedAmenities().slice(0, 6);
  const reviews = featuredReviews.filter((r) => r.rating.status === "verified").slice(0, 2);
  const google = ratings.find((r) => r.platform === "Google" && r.status === "verified");
  const booking = ratings.find((r) => r.platform === "Booking.com" && r.status === "verified");
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const facts = [
    { icon: Clock3, label: locale === "ar" ? "استقبال 24 ساعة" : "24-hour front desk" },
    { icon: Wifi, label: locale === "ar" ? "واي فاي مجاني" : "Free Wi-Fi" },
    { icon: Snowflake, label: locale === "ar" ? "تكييف" : "Air conditioning" },
    { icon: MapPin, label: locale === "ar" ? "وسط البلد، القاهرة" : "Downtown Cairo" },
    ...(google ? [{ icon: Star, label: `${google.score.toFixed(1)}/5 Google` }] : []),
  ];
  const storyPhotos = [
    { key: "room-1", caption: { en: "Comfortable guest rooms", ar: "غرف نزلاء مريحة" } },
    { key: "facilities-1", caption: { en: "Hotel facilities", ar: "مرافق الفندق" } },
    { key: "skyline", caption: { en: "Downtown Cairo nearby", ar: "قريب من وسط البلد" } },
  ];

  return (
    <>
      <Section aria-labelledby="welcome-title">
        <motion.div {...reveal} className="mx-auto mb-10 max-w-3xl text-center md:mb-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
            {t("home.eyebrow")}
          </p>
          <h2
            id="welcome-title"
            className="font-display text-4xl font-semibold leading-tight md:text-5xl"
          >
            {hotel.name}
          </h2>
          <p className="mx-auto mt-5 max-w-prose text-sm leading-7 text-muted-foreground md:text-base">
            {hotel.summary[locale]}
          </p>
        </motion.div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-4 shadow-soft"
            >
              <fact.icon className="size-5 shrink-0 text-brand-gold" aria-hidden="true" />
              <span className="text-sm font-medium">{fact.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {storyPhotos.map((item) => {
            const photo = photoByKey(item.key);
            if (!photo) return null;
            return (
              <figure key={item.key} className="overflow-hidden rounded-xl bg-muted shadow-soft">
                <img
                  src={photo.url}
                  alt={photo.alt[locale]}
                  width="1200"
                  height="800"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="px-4 py-3 text-sm text-muted-foreground">
                  {item.caption[locale]}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow={t("sections.rooms.eyebrow")}
          title={t("home.featuredRooms")}
          subtitle={t("sections.rooms.subtitle")}
        />
        <div className="grid gap-5 md:grid-cols-2">
          {rooms.map((room) => (
            <Card key={room.id} className="overflow-hidden border-border/80 shadow-soft">
              <EditorialPhoto
                imageKey={room.photoKeys[0] ?? "room-1"}
                imgClassName="aspect-[4/3] w-full object-cover"
              />
              <CardHeader>
                <CardTitle className="font-display text-3xl">{room.name[locale]}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {[
                    publicValue(room.sizeM2) ? `${publicValue(room.sizeM2)} m²` : null,
                    publicValue(room.beds)?.[locale],
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {room.features
                  .filter((f) => f.status === "verified")
                  .slice(0, 3)
                  .map((f, i) => (
                    <Badge key={i} variant="secondary">
                      {f.value[locale]}
                    </Badge>
                  ))}
              </CardContent>
              <CardFooter className="justify-between gap-3 border-t border-border/70 pt-4">
                <span className="text-sm font-medium text-primary">{t("room.priceOnRequest")}</span>
                <Button asChild variant="outline" className="rounded-full">
                  <Link to="/rooms/$slug" params={{ slug: room.id }}>
                    {t("common.readMore")}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow={t("sections.amenities.eyebrow")}
          title={t("home.amenitiesTeaser")}
          subtitle={t("sections.amenities.subtitle")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((amenity) => {
            const Icon = iconByName[amenity.icon as keyof typeof iconByName] ?? Check;
            return (
              <div
                key={amenity.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 shadow-soft"
              >
                <Icon className="size-5 text-brand-gold" aria-hidden="true" />
                <span className="text-sm font-medium">{amenity.label[locale]}</span>
              </div>
            );
          })}
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow={t("sections.reviews.eyebrow")}
          title={t("home.reviewsTeaser")}
          subtitle={t("sections.reviews.subtitle")}
        />
        <div className="mb-8 flex flex-wrap justify-center gap-4">
          {google && (
            <div className="rounded-xl border border-border bg-card px-5 py-4 shadow-soft">
              <p className="font-display text-2xl text-brand-gold">{google.score.toFixed(1)}/5</p>
              <p className="text-xs text-muted-foreground">
                Google · {t("reviews.reviewCount", { count: google.reviewCount ?? 0 })}
              </p>
            </div>
          )}
          {booking && (
            <div className="rounded-xl border border-border bg-card px-5 py-4 shadow-soft">
              <p className="font-display text-2xl text-brand-gold">{booking.score.toFixed(1)}/10</p>
              <p className="text-xs text-muted-foreground">Booking.com · {booking.note}</p>
            </div>
          )}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {reviews.map((review, i) => (
            <Card key={i} className="shadow-soft">
              <CardContent className="p-6">
                <p className="text-sm leading-7 text-muted-foreground">“{review.quote[locale]}”</p>
                <p className="mt-4 text-xs font-medium text-primary">
                  {review.platform} · {review.date}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
              {t("sections.location.eyebrow")}
            </p>
            <h2 className="font-display text-4xl font-semibold md:text-5xl">
              {t("home.locationTeaser")}
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {hotel.address.localized[locale]}
            </p>
            <ul className="mt-6 space-y-3">
              {hotel.nearby.slice(0, 3).map((place) => (
                <li key={place.name.en} className="flex items-start gap-3 text-sm">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand-gold" aria-hidden="true" />
                  <span>
                    {place.name[locale]} —{" "}
                    {place.distance.status === "verified"
                      ? place.distance.value
                      : t("common.unknown")}
                  </span>
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" className="mt-6 rounded-full">
              <Link to="/location">
                {t("home.explore")}
                <ArrowRight className="rtl-flip" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <EditorialPhoto
            imageKey="skyline"
            className="overflow-hidden rounded-xl shadow-soft"
            imgClassName="aspect-[4/3] w-full object-cover"
          />
        </div>
      </Section>

      <section className="bg-secondary py-14 text-secondary-foreground md:py-20">
        <div className="hotel-container px-4 text-center sm:px-6 lg:px-0">
          <h2 className="font-display text-4xl font-semibold md:text-5xl">{t("home.finalCta")}</h2>
          <p className="mx-auto mt-4 max-w-prose text-sm leading-7 text-secondary-foreground/80">
            {t("home.finalCtaBody")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-full px-6">
              <a
                href={
                  whatsapp ? buildWhatsAppLink(whatsapp, t("booking.whatsappPrefill")) : "/contact"
                }
                target={whatsapp ? "_blank" : undefined}
                rel={whatsapp ? "noreferrer" : undefined}
              >
                {t("hero.ctaPrimary")}
              </a>
            </Button>
            {hotel.contact.landline && (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-secondary-foreground/30 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10"
              >
                <a href={`tel:${hotel.contact.landline.value}`}>{t("booking.callUs")}</a>
              </Button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function RoomsSection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const publishedRooms = getPublishedRooms();
  const [guestFilter, setGuestFilter] = useState("any");
  const [bedFilter, setBedFilter] = useState("any");
  const filtered = publishedRooms.filter((room) => {
    const sleeps = publicValue(room.sleeps);
    const guestsOk =
      guestFilter === "any" ||
      (sleeps !== null && sleeps !== undefined && sleeps >= Number(guestFilter));
    const bed = publicValue(room.beds)?.en.toLowerCase() ?? "";
    const bedOk =
      bedFilter === "any" ||
      (bedFilter === "single" && bed.includes("single")) ||
      (bedFilter === "double" && bed.includes("double")) ||
      (bedFilter === "queen" && bed.includes("queen"));
    return guestsOk && bedOk;
  });

  return (
    <motion.section
      id="rooms"
      {...reveal}
      className={cn(
        "scroll-mt-24",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
    >
      <div className="hotel-container px-4 sm:px-6 lg:px-0">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.rooms.title")}
          subtitle={t("sections.rooms.subtitle")}
          eyebrow={t("sections.rooms.eyebrow")}
        />
        {standalone && (
          <div className="mb-8 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft sm:flex-row sm:items-end">
            <FormField id="filter-guests" label={t("rooms.filterGuests")} className="sm:max-w-48">
              <ListboxSelect
                id="filter-guests"
                value={guestFilter}
                onChange={setGuestFilter}
                options={[
                  { value: "any", label: t("booking.anyRoom") },
                  { value: "1", label: "1+" },
                  { value: "2", label: "2+" },
                  { value: "3", label: "3+" },
                ]}
              />
            </FormField>
            <FormField id="filter-bed" label={t("rooms.filterBed")} className="sm:max-w-56">
              <ListboxSelect
                id="filter-bed"
                value={bedFilter}
                onChange={setBedFilter}
                options={[
                  { value: "any", label: t("rooms.allBeds") },
                  { value: "single", label: locale === "ar" ? "سرير مفرد" : "Single bed" },
                  { value: "double", label: locale === "ar" ? "سرير دبل" : "Double bed" },
                  { value: "queen", label: locale === "ar" ? "سرير كوين" : "Queen bed" },
                ]}
              />
            </FormField>
          </div>
        )}
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((room) => {
            const photo = photoByKey(room.photoKeys[0] ?? "");
            const size = publicValue(room.sizeM2);
            const sleeps = publicValue(room.sleeps);
            const beds = publicValue(room.beds);
            const features = room.features.filter((feature) => feature.status === "verified");
            return (
              <Card
                key={room.id}
                className="group flex h-full flex-col overflow-hidden border-border/80 bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  {photo && (
                    <img
                      src={photo.url}
                      alt={photo.alt[locale]}
                      width="960"
                      height="720"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                    />
                  )}
                </div>
                <CardHeader className="gap-3 px-6 pb-3 pt-6">
                  <CardTitle className="font-display text-3xl font-semibold">
                    {room.name[locale]}
                  </CardTitle>
                  <div className="flex flex-wrap gap-2">
                    {size !== null && size !== undefined && (
                      <Badge variant="outline" className="rounded-full">
                        {t("room.size", { size })}
                      </Badge>
                    )}
                    {sleeps !== null && sleeps !== undefined && (
                      <Badge variant="outline" className="rounded-full">
                        {t("room.sleeps", { count: sleeps })}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 px-6 pb-5">
                  {beds && (
                    <p className="text-sm text-muted-foreground">
                      {t("room.bedDetails")}: {beds[locale]}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {features.slice(0, 4).map((feature, index) => (
                      <span
                        key={`${room.id}-feature-${index}`}
                        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                      >
                        <Check className="size-3.5 text-brand-gold" aria-hidden="true" />
                        {feature.value[locale]}
                      </span>
                    ))}
                    {features.length > 4 && (
                      <span className="text-xs text-muted-foreground">+{features.length - 4}</span>
                    )}
                  </div>
                  <p className="mt-5 font-semibold text-primary">{t("room.priceOnRequest")}</p>
                </CardContent>
                <CardFooter className="grid gap-2 px-6 pb-6 sm:grid-cols-2">
                  <Button asChild variant="outline" className="rounded-full">
                    <Link to="/rooms/$slug" params={{ slug: room.id }}>
                      {t("common.readMore")}
                    </Link>
                  </Button>
                  <Button asChild className="rounded-full">
                    <Link to="/contact" search={{ room: room.id }}>
                      {t("room.ask")}
                      <ArrowRight className="rtl-flip" aria-hidden="true" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
        {standalone && filtered.length === 0 && (
          <p className="mt-6 text-center text-sm text-muted-foreground">{t("rooms.noResults")}</p>
        )}
        {standalone && publishedRooms.length > 0 && (
          <div className="mt-12 overflow-x-auto rounded-xl border border-border bg-card shadow-soft">
            <table className="w-full min-w-[36rem] text-start text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">{t("nav.rooms")}</th>
                  <th className="px-4 py-3 font-medium">
                    {t("room.size", { size: "" }).replace(/\s*m²/, "") || "m²"}
                  </th>
                  <th className="px-4 py-3 font-medium">{t("room.bedDetails")}</th>
                  <th className="px-4 py-3 font-medium">{t("room.features")}</th>
                </tr>
              </thead>
              <tbody>
                {publishedRooms.map((room) => (
                  <tr key={room.id} className="border-t border-border align-top">
                    <td className="px-4 py-3 font-medium">{room.name[locale]}</td>
                    <td className="px-4 py-3">
                      {publicValue(room.sizeM2) ? `${publicValue(room.sizeM2)} m²` : "—"}
                    </td>
                    <td className="px-4 py-3">{publicValue(room.beds)?.[locale] ?? "—"}</td>
                    <td className="px-4 py-3">
                      {room.features
                        .filter((f) => f.status === "verified")
                        .map((f) => f.value[locale])
                        .join(" · ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.section>
  );
}

export function RoomDetailSection({ room }: { room: Room }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const [activePhoto, setActivePhoto] = useState(0);
  const photos = room.photoKeys
    .map((key) => photoByKey(key))
    .filter((photo): photo is GalleryImage => Boolean(photo));
  const size = publicValue(room.sizeM2);
  const sleeps = publicValue(room.sleeps);
  const beds = publicValue(room.beds);
  const features = room.features.filter((feature) => feature.status === "verified");
  const others = getPublishedRooms()
    .filter((item) => item.id !== room.id)
    .slice(0, 2);
  const mainPhoto = photos[activePhoto] ?? photos[0];

  return (
    <motion.article {...reveal} className="py-14 md:py-20 lg:py-24">
      <div className="hotel-container px-4 sm:px-6 lg:px-0">
        <nav
          aria-label={t("aria.mainNavigation")}
          className="mb-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <Link to="/" className="hover:text-primary">
            {t("nav.home")}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/rooms" className="hover:text-primary">
            {t("nav.rooms")}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">{room.name[locale]}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            {mainPhoto && (
              <div className="overflow-hidden rounded-2xl bg-muted shadow-soft">
                <img
                  src={mainPhoto.url}
                  alt={mainPhoto.alt[locale]}
                  width="1280"
                  height="960"
                  loading="eager"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            )}
            {photos.length > 1 && (
              <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {photos.map((photo, index) => (
                  <button
                    key={photo.key}
                    type="button"
                    onClick={() => setActivePhoto(index)}
                    className={cn(
                      "overflow-hidden rounded-lg border-2",
                      index === activePhoto ? "border-primary" : "border-transparent",
                    )}
                    aria-label={photo.alt[locale]}
                  >
                    <img
                      src={photo.url}
                      alt=""
                      width="320"
                      height="240"
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="h-fit rounded-2xl border border-border bg-card p-7 shadow-lift md:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
              {t("room.roomDetails")}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight md:text-5xl">
              {room.name[locale]}
            </h1>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{t("room.detailsTitle")}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {size !== null && size !== undefined && (
                <Badge variant="outline" className="rounded-full">
                  {t("room.size", { size })}
                </Badge>
              )}
              {sleeps !== null && sleeps !== undefined && (
                <Badge variant="outline" className="rounded-full">
                  {t("room.sleeps", { count: sleeps })}
                </Badge>
              )}
            </div>
            {beds && (
              <p className="mt-6 text-sm text-muted-foreground">
                {t("room.bedDetails")}: {beds[locale]}
              </p>
            )}
            <h2 className="mt-8 text-sm font-semibold">{t("room.features")}</h2>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
              {features.map((feature, index) => (
                <li key={`${room.id}-detail-feature-${index}`} className="flex items-center gap-2">
                  <Check className="size-4 shrink-0 text-brand-gold" aria-hidden="true" />
                  {feature.value[locale]}
                </li>
              ))}
            </ul>
            <p className="mt-8 font-semibold text-primary">{t("room.priceOnRequest")}</p>
            <Button asChild size="lg" className="mt-5 w-full rounded-full shadow-gold">
              <Link to="/contact" search={{ room: room.id }}>
                {t("room.ask")}
                <ArrowRight className="rtl-flip" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="ghost" className="mt-3 w-full rounded-full">
              <Link to="/rooms">{t("room.backToRooms")}</Link>
            </Button>
          </div>
        </div>

        {others.length > 0 && (
          <section className="mt-16" aria-labelledby="other-rooms-title">
            <h2 id="other-rooms-title" className="font-display text-3xl font-semibold">
              {t("sections.rooms.title")}
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {others.map((other) => {
                const photo = photoByKey(other.photoKeys[0] ?? "");
                return (
                  <Card key={other.id} className="overflow-hidden shadow-soft">
                    {photo && (
                      <img
                        src={photo.url}
                        alt={photo.alt[locale]}
                        width="960"
                        height="720"
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    )}
                    <CardHeader>
                      <CardTitle className="font-display text-2xl">{other.name[locale]}</CardTitle>
                    </CardHeader>
                    <CardFooter>
                      <Button asChild variant="outline" className="rounded-full">
                        <Link to="/rooms/$slug" params={{ slug: other.id }}>
                          {t("common.readMore")}
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </motion.article>
  );
}

export function AmenitiesSection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const publishedAmenities = getPublishedAmenities();
  const groups = [
    {
      title: locale === "ar" ? "الغرفة" : "In room",
      ids: ["ac", "satellite-tv", "private-bathroom", "kettle"],
    },
    {
      title: locale === "ar" ? "الخدمات" : "Services",
      ids: ["front-desk-24", "security-24", "luggage-storage", "laundry", "currency-exchange"],
    },
    {
      title: locale === "ar" ? "الطعام والمرافق" : "Dining & facilities",
      ids: ["breakfast", "shared-kitchen", "airport-transfer", "elevator", "wifi"],
    },
  ]
    .map((group) => ({
      title: group.title,
      items: publishedAmenities.filter((a) => group.ids.includes(a.id)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <motion.section
      id="amenities"
      {...reveal}
      className={cn(
        "scroll-mt-24 bg-muted/50",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
    >
      <div className="hotel-container px-4 sm:px-6 lg:px-0">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.amenities.title")}
          subtitle={t("sections.amenities.subtitle")}
          eyebrow={t("sections.amenities.eyebrow")}
        />
        <div className="grid gap-6 lg:grid-cols-3">
          {groups.map((group) => (
            <div
              key={group.title}
              className="rounded-xl border border-border bg-card p-6 shadow-soft"
            >
              <h3 className="font-display text-2xl font-semibold">{group.title}</h3>
              <ul className="mt-5 space-y-4">
                {group.items.map((amenity) => {
                  const Icon = iconByName[amenity.icon as keyof typeof iconByName] ?? Check;
                  return (
                    <li key={amenity.id} className="flex items-start gap-3 text-sm">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-brand-gold">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="pt-1.5">{amenity.label[locale]}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <EditorialPhoto
            imageKey="breakfast"
            className="overflow-hidden rounded-xl bg-card shadow-soft"
            imgClassName="aspect-[16/9] w-full object-cover"
          />
          <EditorialPhoto
            imageKey="food-2"
            className="overflow-hidden rounded-xl bg-card shadow-soft"
            imgClassName="aspect-[16/9] w-full object-cover"
          />
        </div>
      </div>
    </motion.section>
  );
}

export function GallerySection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [filter, setFilter] = useState<GalleryKind | "all">("all");
  const categories: Array<GalleryKind | "all"> = [
    "all",
    "room",
    "beds",
    "food",
    "facilities",
    "exterior",
    "skyline",
    "details",
  ];
  const filtered = filter === "all" ? gallery : gallery.filter((image) => image.kind === filter);
  const activeImage = activeIndex === null ? null : filtered[activeIndex];
  const changeImage = useCallback(
    (amount: number) => {
      if (activeIndex === null || filtered.length === 0) return;
      setActiveIndex((activeIndex + amount + filtered.length) % filtered.length);
    },
    [activeIndex, filtered.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") changeImage(1);
      if (event.key === "ArrowLeft") changeImage(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, changeImage]);

  return (
    <motion.section
      id="gallery"
      {...reveal}
      className={cn(
        "scroll-mt-24",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
    >
      <div className="hotel-container px-4 sm:px-6 lg:px-0">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.gallery.title")}
          subtitle={t("sections.gallery.subtitle")}
          eyebrow={t("sections.gallery.eyebrow")}
        />
        {standalone && (
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                type="button"
                variant={filter === category ? "default" : "outline"}
                size="sm"
                className="rounded-full"
                onClick={() => {
                  setFilter(category);
                  setActiveIndex(null);
                }}
              >
                {category === "all" ? t("gallery.all") : t(`gallery.categories.${category}`)}
              </Button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {filtered.map((image, index) => (
            <button
              key={image.key}
              type="button"
              className="group relative overflow-hidden rounded-xl bg-muted text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setActiveIndex(index)}
              aria-label={t("gallery.openImage", { number: index + 1 })}
            >
              <img
                src={image.url}
                alt={image.alt[locale]}
                width="960"
                height="720"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/75 to-transparent p-4 pt-12 text-xs font-medium text-background">
                {image.alt[locale]}
              </span>
            </button>
          ))}
        </div>
      </div>
      <Dialog
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent className="max-w-5xl border-border bg-card p-3 sm:p-5">
          {activeImage && (
            <>
              <DialogTitle className="sr-only">{activeImage.alt[locale]}</DialogTitle>
              <DialogDescription className="sr-only">
                {t("gallery.imageNumber", { number: (activeIndex ?? 0) + 1 })}
              </DialogDescription>
              <div className="relative grid min-h-[18rem] place-items-center overflow-hidden rounded-md bg-muted sm:min-h-[32rem]">
                <img
                  src={activeImage.url}
                  alt={activeImage.alt[locale]}
                  className="max-h-[78vh] w-full object-contain"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full"
                  aria-label={t("gallery.previous")}
                  onClick={() => changeImage(-1)}
                >
                  <ChevronLeft className="size-5 rtl-flip" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full"
                  aria-label={t("gallery.next")}
                  onClick={() => changeImage(1)}
                >
                  <ChevronRight className="size-5 rtl-flip" aria-hidden="true" />
                </Button>
              </div>
              <p className="px-1 text-sm text-muted-foreground">{activeImage.alt[locale]}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.section>
  );
}

export function LocationSection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const [copied, setCopied] = useState(false);
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(hotel.address.localized[locale]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <motion.section
      id="location"
      {...reveal}
      className={cn(
        "scroll-mt-24 bg-muted/50",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
    >
      <div className="hotel-container px-4 sm:px-6 lg:px-0">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.location.title")}
          subtitle={t("sections.location.subtitle")}
          eyebrow={t("sections.location.eyebrow")}
        />
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col gap-4">
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
              <iframe
                title={t("location.mapTitle")}
                src={hotel.geo.mapEmbedUrl}
                className="aspect-[4/3] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <EditorialPhoto
              imageKey="skyline"
              className="overflow-hidden rounded-xl bg-muted shadow-soft"
              imgClassName="aspect-[16/9] w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center rounded-xl border border-border bg-card p-7 shadow-soft md:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
              {t("location.address")}
            </p>
            <p className="mt-3 font-display text-3xl font-semibold">
              {hotel.address.localized[locale]}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild variant="outline" className="rounded-full">
                <a href={hotel.geo.mapsUrl} target="_blank" rel="noreferrer">
                  <MapPin className="size-4" aria-hidden="true" />
                  {t("location.openMaps")}
                </a>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={copyAddress}
              >
                <Copy className="size-4" aria-hidden="true" />
                {copied ? t("location.copied") : t("location.copyAddress")}
              </Button>
            </div>
            <div className="mt-8 border-t border-border pt-6">
              <h3 className="text-sm font-semibold">{t("location.nearby")}</h3>
              <ul className="mt-3 grid gap-3">
                {hotel.nearby.map((place) => {
                  const distance = publicValue(place.distance);
                  if (!distance) return null;
                  return (
                    <li
                      key={place.name.en}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="text-muted-foreground">{place.name[locale]}</span>
                      <span className="shrink-0 font-medium text-foreground">{distance}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

export function ReviewsSection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const [filter, setFilter] = useState("all");
  const verifiedRatings = ratings.filter((rating) => rating.status === "verified");
  const featuredRatings = verifiedRatings.filter((rating) =>
    ["Google", "Booking.com"].includes(rating.platform),
  );
  const reviews = featuredReviews.filter((review) => review.rating.status === "verified");
  const filtered =
    filter === "all"
      ? reviews
      : reviews.filter((review) => review.platform.toLowerCase().includes(filter.toLowerCase()));
  return (
    <motion.section
      id="reviews"
      {...reveal}
      className={cn(
        "scroll-mt-24",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
    >
      <div className="hotel-container px-4 sm:px-6 lg:px-0">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.reviews.title")}
          subtitle={t("sections.reviews.subtitle")}
          eyebrow={t("sections.reviews.eyebrow")}
        />
        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          {featuredRatings.map((rating) => (
            <div
              key={rating.platform}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-5 shadow-soft"
            >
              <div>
                <p className="text-sm font-semibold">{rating.platform}</p>
                {rating.reviewCount !== null && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("reviews.reviewCount", { count: rating.reviewCount })}
                  </p>
                )}
                {rating.note && (
                  <p className="mt-1 text-xs text-muted-foreground">{t("reviews.award")}</p>
                )}
              </div>
              <div className="flex items-baseline gap-1 text-brand-gold">
                <Star className="size-4 fill-current" aria-hidden="true" />
                <span className="font-display text-3xl font-semibold">
                  {rating.score.toFixed(1)}
                </span>
                <span className="text-sm text-muted-foreground">/{rating.outOf}</span>
              </div>
            </div>
          ))}
        </div>
        {standalone && (
          <div className="mb-6 flex flex-wrap gap-2">
            {["all", "Google", "Booking.com", "Trip"].map((value) => (
              <Button
                key={value}
                type="button"
                variant={filter === value ? "default" : "outline"}
                size="sm"
                className="rounded-full"
                onClick={() => setFilter(value)}
              >
                {value === "all" ? t("reviews.filterAll") : value}
              </Button>
            ))}
          </div>
        )}
        <div className="grid gap-5 md:grid-cols-3">
          {filtered.map((review) => (
            <Card
              key={`${review.platform}-${review.date}`}
              className="border-border/80 bg-card shadow-soft"
            >
              <CardContent className="p-6">
                <div
                  className="mb-4 flex gap-1 text-brand-gold"
                  aria-label={t("reviews.stars", { count: review.rating.value })}
                >
                  {Array.from({ length: review.outOf }, (_, index) => (
                    <Star
                      key={index}
                      className={`size-4 ${index < Math.round(review.rating.value) ? "fill-current" : ""}`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="min-h-28 text-sm leading-7 text-foreground">
                  “{review.quote[locale]}”
                </blockquote>
                <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
                  {t("reviews.source", { platform: review.platform, date: review.date })}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

export function FaqSection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const [query, setQuery] = useState("");
  const publishedFaq = getPublishedFaq().filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return item.q[locale].toLowerCase().includes(q) || item.a[locale].toLowerCase().includes(q);
  });
  return (
    <motion.section
      id="faq"
      {...reveal}
      className={cn(
        "scroll-mt-24 bg-muted/50",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
    >
      <div className="hotel-container max-w-4xl px-4 sm:px-6 lg:px-0">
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
      </div>
    </motion.section>
  );
}

type FieldErrors = {
  checkIn?: string | undefined;
  checkOut?: string | undefined;
  guests?: string | undefined;
};

function hotelToday(): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "1970";
  return startOfDay(new Date(Number(get("year")), Number(get("month")) - 1, Number(get("day"))));
}

export function BookingSection({
  standalone = false,
  initialRoom,
}: {
  standalone?: boolean;
  initialRoom?: string;
}) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const publishedRooms = getPublishedRooms();
  const [today, setToday] = useState<Date>(() => startOfDay(new Date()));
  useEffect(() => {
    setToday(hotelToday());
  }, []);
  const maxDate =
    bookingRules.maxAdvanceDays !== null ? addDays(today, bookingRules.maxAdvanceDays) : undefined;
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [roomId, setRoomId] = useState(
    publishedRooms.some((room) => room.id === initialRoom) ? (initialRoom ?? "any") : "any",
  );
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const phone = hotel.contact.landline;
  const email = publicValue(hotel.contact.email);
  const selectedRoomData = publishedRooms.find((room) => room.id === roomId);
  const checkInDate = checkIn ? parseISO(checkIn) : undefined;
  const checkOutDate = checkOut ? parseISO(checkOut) : undefined;
  const nights =
    checkInDate && checkOutDate ? differenceInCalendarDays(checkOutDate, checkInDate) : 0;

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const minCheckIn = today;
    const minCheckOut = checkInDate ? addDays(startOfDay(checkInDate), 1) : addDays(today, 1);
    if (!checkIn) next.checkIn = t("booking.dateRequired");
    else if (checkInDate && startOfDay(checkInDate) < minCheckIn)
      next.checkIn = t("booking.checkInPast");
    else if (maxDate && checkInDate && startOfDay(checkInDate) > maxDate)
      next.checkIn = t("booking.dateRequired");

    if (!checkOut) next.checkOut = t("booking.dateRequired");
    else if (checkInDate && checkOutDate && startOfDay(checkOutDate) <= startOfDay(checkInDate))
      next.checkOut = t("booking.checkOutAfter");
    else if (checkOutDate && startOfDay(checkOutDate) < minCheckOut)
      next.checkOut = t("booking.checkOutAfter");
    else if (
      bookingRules.maxStayNights !== null &&
      checkInDate &&
      checkOutDate &&
      differenceInCalendarDays(startOfDay(checkOutDate), startOfDay(checkInDate)) >
        bookingRules.maxStayNights
    )
      next.checkOut = t("booking.checkOutAfter");

    if (guests < 1) next.guests = t("booking.required");
    return next;
  };

  const submitInquiry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!whatsapp) return;
    const room = publishedRooms.find((item) => item.id === roomId);
    const url = bookingUrl(locale, {
      checkIn,
      checkOut,
      guests,
      roomName: room ? room.name[locale] : undefined,
      notes,
      nights: nights > 0 ? nights : undefined,
    });
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
    setSubmitted(true);
  };

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(hotel.address.localized[locale]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.section
      id="contact"
      {...reveal}
      className={cn(
        "scroll-mt-24 bg-secondary text-secondary-foreground",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
    >
      <div className="hotel-container px-4 pb-28 sm:px-6 md:pb-0 lg:px-0">
        <SectionHeading
          inverse
          level={standalone ? 1 : 2}
          title={t("sections.contact.title")}
          subtitle={t("sections.contact.subtitle")}
          eyebrow={t("sections.contact.eyebrow")}
          className={standalone ? "mb-8 md:mb-10" : undefined}
        />
        <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-5">
            <div className="rounded-xl border border-secondary-foreground/15 bg-secondary-foreground/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-brand-gold">
                {t("booking.address")}
              </p>
              <p className="mt-2 text-sm leading-7 text-secondary-foreground/85">
                {hotel.address.localized[locale]}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full border-secondary-foreground/25 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10"
                  onClick={copyAddress}
                >
                  <Copy className="size-4" aria-hidden="true" />
                  {copied ? t("booking.copied") : t("booking.copyAddress")}
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-full border-secondary-foreground/25 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10"
                >
                  <a href={hotel.geo.mapsUrl} target="_blank" rel="noreferrer">
                    <MapPin className="size-4" aria-hidden="true" />
                    {t("booking.openMaps")}
                  </a>
                </Button>
              </div>
            </div>
            {phone && (
              <a
                href={`tel:${phone.value}`}
                className="flex items-center justify-between gap-4 border-b border-secondary-foreground/20 py-4 transition-colors hover:text-brand-gold"
              >
                <span>
                  <span className="block text-xs text-secondary-foreground/70">
                    {t("booking.callUs")}
                  </span>
                  <span className="mt-1 block text-lg font-semibold">{phone.display}</span>
                </span>
                <ArrowRight className="size-5 rtl-flip" aria-hidden="true" />
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="flex items-center justify-between gap-4 border-b border-secondary-foreground/20 py-4 transition-colors hover:text-brand-gold"
              >
                <span>
                  <span className="block text-xs text-secondary-foreground/70">
                    {t("booking.emailUs")}
                  </span>
                  <span className="mt-1 block break-all text-lg font-semibold">{email}</span>
                </span>
                <ArrowRight className="size-5 rtl-flip" aria-hidden="true" />
              </a>
            )}
            {publicValue(hotel.checkIn) && (
              <p className="text-sm text-secondary-foreground/80">
                <span className="font-medium text-secondary-foreground">
                  {t("booking.checkInTime")}:
                </span>{" "}
                {publicValue(hotel.checkIn)}
              </p>
            )}
            <p className="max-w-sm text-sm leading-7 text-secondary-foreground/80">
              {t("booking.availabilityNote")}
            </p>
          </div>

          <Card className="border-border/70 bg-card text-card-foreground shadow-lift">
            <CardHeader className="px-6 pb-2 pt-6 sm:px-8 sm:pt-8">
              <CardTitle className="font-display text-3xl">{t("booking.title")}</CardTitle>
            </CardHeader>
            <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
              {submitted ? (
                <div className="rounded-xl border border-primary/25 bg-primary/5 p-6 text-center">
                  <p className="font-display text-2xl font-semibold text-foreground">
                    {t("booking.thankYou")}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {t("booking.thankYouBody")}
                  </p>
                </div>
              ) : (
                <form
                  className="grid gap-x-5 gap-y-5 sm:grid-cols-2"
                  onSubmit={submitInquiry}
                  noValidate
                >
                  <FormField id="check-in" label={t("booking.checkIn")} error={errors.checkIn}>
                    <DatePicker
                      id="check-in"
                      value={checkIn}
                      onChange={(value) => {
                        setCheckIn(value);
                        if (checkOut && value && checkOut <= value) setCheckOut("");
                        setErrors((current) => ({
                          ...current,
                          checkIn: undefined,
                          checkOut: undefined,
                        }));
                      }}
                      locale={locale}
                      placeholder={t("booking.datePlaceholder")}
                      invalid={Boolean(errors.checkIn)}
                      minDate={today}
                      maxDate={maxDate}
                      ariaDescribedBy={errors.checkIn ? "check-in-error" : undefined}
                    />
                  </FormField>
                  <FormField
                    id="check-out"
                    label={t("booking.checkOut")}
                    error={errors.checkOut}
                    hint={nights > 0 ? t("booking.nights", { count: nights }) : undefined}
                  >
                    <DatePicker
                      id="check-out"
                      value={checkOut}
                      onChange={(value) => {
                        setCheckOut(value);
                        setErrors((current) => ({ ...current, checkOut: undefined }));
                      }}
                      locale={locale}
                      placeholder={t("booking.datePlaceholder")}
                      invalid={Boolean(errors.checkOut)}
                      minDate={
                        checkInDate ? addDays(startOfDay(checkInDate), 1) : addDays(today, 1)
                      }
                      maxDate={
                        checkInDate && bookingRules.maxStayNights !== null
                          ? addDays(startOfDay(checkInDate), bookingRules.maxStayNights)
                          : maxDate
                      }
                      defaultMonth={checkInDate ?? addDays(today, 1)}
                      ariaDescribedBy={
                        errors.checkOut
                          ? "check-out-error"
                          : nights > 0
                            ? "check-out-hint"
                            : undefined
                      }
                    />
                  </FormField>
                  <FormField id="guests" label={t("booking.guests")} error={errors.guests}>
                    <div className="flex h-11 items-center rounded-md border border-input bg-background shadow-sm">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-full rounded-none rounded-s-md"
                        aria-label={t("booking.guestsDecrease")}
                        onClick={() => setGuests((value) => Math.max(1, value - 1))}
                        disabled={guests <= 1}
                      >
                        <Minus className="size-4" aria-hidden="true" />
                      </Button>
                      <Input
                        id="guests"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={String(guests)}
                        onChange={(event) => {
                          const digits = event.target.value.replace(/[^\d]/g, "");
                          setGuests(digits ? Math.max(1, Number(digits)) : 1);
                        }}
                        aria-describedby={errors.guests ? "guests-error" : undefined}
                        className="h-full border-0 text-center shadow-none focus-visible:ring-0"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-full rounded-none rounded-e-md"
                        aria-label={t("booking.guestsIncrease")}
                        onClick={() => setGuests((value) => value + 1)}
                      >
                        <Plus className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </FormField>
                  <FormField id="room-type" label={t("booking.roomType")}>
                    <ListboxSelect
                      id="room-type"
                      value={roomId}
                      onChange={setRoomId}
                      ariaLabelledBy="room-type-label"
                      options={[
                        { value: "any", label: t("booking.anyRoom") },
                        ...publishedRooms.map((room) => ({
                          value: room.id,
                          label: room.name[locale],
                        })),
                      ]}
                    />
                  </FormField>
                  <div className="grid gap-2 sm:col-span-2">
                    <label htmlFor="notes" className="text-sm font-medium leading-none">
                      {t("booking.notes")}
                    </label>
                    <Textarea
                      id="notes"
                      rows={4}
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      className="min-h-28"
                    />
                  </div>
                  {selectedRoomData && (
                    <p className="sm:col-span-2 text-xs text-muted-foreground">
                      {t("booking.roomChoice")}: {selectedRoomData.name[locale]}
                    </p>
                  )}
                  <div className="sm:col-span-2">
                    {whatsapp ? (
                      <Button type="submit" size="lg" className="h-11 w-full rounded-full">
                        {t("booking.submit")}
                        <ArrowRight className="rtl-flip" aria-hidden="true" />
                      </Button>
                    ) : (
                      <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
                        <p className="font-medium text-foreground">
                          {t("booking.whatsappUnavailable")}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {phone && (
                            <Button asChild variant="outline" className="rounded-full">
                              <a href={`tel:${phone.value}`}>{t("booking.callUs")}</a>
                            </Button>
                          )}
                          {email && (
                            <Button asChild variant="outline" className="rounded-full">
                              <a href={`mailto:${email}`}>{t("booking.emailUs")}</a>
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                    <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                      {t("booking.availabilityNote")}
                    </p>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.section>
  );
}

const COPYRIGHT_YEAR = 2026;

export function SiteFooter() {
  const { t, locale } = useSiteCopy();
  const whatsapp = publicValue(hotel.contact.whatsapp);
  return (
    <footer className="bg-background pb-24 pt-12 md:pb-10">
      <div className="hotel-container px-4 sm:px-6 lg:px-0">
        <div className="grid gap-10 border-b border-border pb-9 md:grid-cols-3">
          <div>
            <LogoLockup />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              {hotel.address.localized[locale]}
            </p>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              {t("footer.quickLinks")}
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {navigation.slice(1).map((item) => (
                <Link
                  key={item.id}
                  to={item.to}
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {t(`nav.${item.key}`)}
                </Link>
              ))}
            </div>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              {t("sections.contact.title")}
            </p>
            {hotel.contact.landline && (
              <a href={`tel:${hotel.contact.landline.value}`} className="block hover:text-primary">
                {hotel.contact.landline.display}
              </a>
            )}
            {publicValue(hotel.contact.email) && (
              <a
                href={`mailto:${publicValue(hotel.contact.email)}`}
                className="block break-all hover:text-primary"
              >
                {publicValue(hotel.contact.email)}
              </a>
            )}
            {whatsapp && (
              <a
                href={buildWhatsAppLink(whatsapp, t("booking.whatsappPrefill"))}
                target="_blank"
                rel="noreferrer"
                className="block hover:text-primary"
              >
                WhatsApp
              </a>
            )}
            <div className="flex items-center gap-2 pt-2">
              <LanguageButton />
              <ThemeButton />
            </div>
          </div>
        </div>
        <p className="pt-5 text-xs text-muted-foreground">
          {t("footer.copyright", { year: COPYRIGHT_YEAR })} · {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}

export function FloatingNavigation() {
  const { t } = useSiteCopy();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  if (pathname === "/contact") return null;
  const items = [
    { id: "home", to: "/", icon: Home, label: t("nav.home") },
    { id: "rooms", to: "/rooms", icon: BedDouble, label: t("nav.rooms") },
    { id: "contact", to: "/contact", icon: MessageCircle, label: t("nav.contact") },
  ] as const;
  return (
    <nav
      className="fixed inset-x-0 bottom-3 z-30 mx-auto flex w-fit items-center gap-1 rounded-full border border-border/80 bg-card/92 p-1.5 shadow-lift backdrop-blur-xl md:hidden"
      aria-label={t("aria.mobileNavigation")}
    >
      {items.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          className="flex min-w-16 flex-col items-center justify-center gap-0.5 rounded-full px-3 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
          activeProps={{
            className:
              "flex min-w-16 flex-col items-center justify-center gap-0.5 rounded-full bg-muted px-3 py-2 text-primary",
          }}
          activeOptions={{ exact: item.to === "/" }}
          aria-label={item.label}
        >
          <item.icon className="size-5" aria-hidden="true" />
          <span className="text-[10px] font-medium leading-none">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
