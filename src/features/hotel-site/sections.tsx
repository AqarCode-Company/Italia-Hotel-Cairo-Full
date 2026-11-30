import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { addDays, parseISO } from "date-fns";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Banknote,
  Bath,
  Briefcase,
  Car,
  Check,
  Clock3,
  Coffee,
  MapPin,
  Menu,
  Moon,
  ShieldCheck,
  Shirt,
  Snowflake,
  Star,
  Sun,
  UtensilsCrossed,
  Wifi,
  Tv,
  CookingPot,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import { amenities } from "@/data/amenities";
import { getPublishedFaq } from "@/data/faq";
import { gallery, logo, photoByKey } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { featuredReviews, ratings } from "@/data/reviews";
import { rooms, type Room } from "@/data/rooms";
import { publicValue } from "@/data/types";
import { buildWhatsAppLink, getPublishedAmenities, getPublishedRooms } from "@/lib/hotel-content";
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
  ArrowUpDown,
  Briefcase,
  Shirt,
  Banknote,
} as const;

function useReveal() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return {};
  return {
    initial: { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 0.58, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  };
}

function SectionHeading({
  title,
  subtitle,
  eyebrow,
  level = 2,
  inverse = false,
}: {
  title: string;
  subtitle: string;
  eyebrow: string;
  level?: 1 | 2;
  inverse?: boolean;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
        {eyebrow}
      </p>
      <Heading
        className={`font-display text-4xl font-semibold leading-tight md:text-5xl ${inverse ? "text-secondary-foreground" : "text-foreground"}`}
      >
        {title}
      </Heading>
      <p
        className={`mx-auto mt-4 max-w-prose text-sm leading-7 md:text-base ${inverse ? "text-secondary-foreground/75" : "text-muted-foreground"}`}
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
      <div className="hotel-container flex h-[4.75rem] items-center justify-between gap-3">
        <LogoLockup />
        <nav className="hidden items-center gap-5 lg:flex" aria-label={t("aria.mainNavigation")}>
          {navigation.slice(1).map((item) => (
            <Link
              key={item.id}
              to={item.to}
              className="nav-link text-sm text-muted-foreground transition-colors hover:text-primary"
              activeProps={{ className: "nav-link text-sm font-semibold text-primary" }}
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
          <Button asChild size="sm" className="hidden rounded-full px-4 sm:inline-flex">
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
  const heroPhoto = gallery.find((image) => image.key === "hero-exterior") ?? gallery[0];
  const google = ratings.find(
    (rating) => rating.platform === "Google" && rating.status === "verified",
  );
  const booking = ratings.find(
    (rating) => rating.platform === "Booking.com" && rating.status === "verified",
  );
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const bookingLink = whatsapp
    ? buildWhatsAppLink(whatsapp, t("booking.whatsappPrefill"))
    : "/contact";

  if (!heroPhoto) return null;
  return (
    <section
      id="home"
      className="hero relative isolate flex min-h-[38rem] items-center overflow-hidden md:min-h-[42rem]"
    >
      <img
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        src={heroPhoto.url}
        alt={heroPhoto.alt[locale]}
        width="1920"
        height="1080"
        fetchPriority="high"
      />
      <div className="hero-scrim absolute inset-0 -z-10" />
      <motion.div
        {...reveal}
        className="hotel-container grid items-center gap-10 py-20 md:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.65fr)] md:py-28"
      >
        <div className="max-w-2xl text-hero-foreground">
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
              <a href={bookingLink} target="_blank" rel="noreferrer">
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
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          {google && (
            <div className="glass-rating min-w-44 rounded-xl border border-hero-foreground/30 px-5 py-4 text-hero-foreground shadow-soft">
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
            <div className="glass-rating min-w-44 rounded-xl border border-hero-foreground/30 px-5 py-4 text-hero-foreground shadow-soft">
              <p className="font-display text-3xl font-semibold text-brand-gold">
                {booking.score.toFixed(1)}
                <span className="text-base">/{booking.outOf}</span>
              </p>
              <p className="mt-1 text-xs text-hero-muted">{t("hero.bookingAward")}</p>
            </div>
          )}
        </div>
      </motion.div>
      <Link
        to="/rooms"
        className="absolute bottom-7 start-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs text-hero-muted"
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
  const featuredPages = navigation.filter((item) =>
    ["rooms", "amenities", "location"].includes(item.id),
  );

  return (
    <motion.section {...reveal} className="py-20 md:py-28" aria-labelledby="welcome-title">
      <div className="hotel-container">
        <div className="mx-auto mb-12 max-w-3xl text-center">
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
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {featuredPages.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              className="group rounded-xl border border-border bg-card p-7 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lift"
            >
              <div className="flex h-full flex-col">
                <h3 className="font-display text-3xl font-semibold">
                  {t(`sections.${item.key}.title`)}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-muted-foreground">
                  {t(`sections.${item.key}.subtitle`)}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                  {t("home.explore")}
                  <ArrowRight
                    className="size-4 rtl-flip transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <EditorialPhoto
            imageKey="facilities-1"
            className="overflow-hidden rounded-xl bg-muted shadow-soft"
            imgClassName="aspect-[4/3] w-full object-cover"
          />
          <EditorialPhoto
            imageKey="exterior-2"
            className="overflow-hidden rounded-xl bg-muted shadow-soft"
            imgClassName="aspect-[4/3] w-full object-cover"
          />
          <EditorialPhoto
            imageKey="details-1"
            className="overflow-hidden rounded-xl bg-muted shadow-soft"
            imgClassName="aspect-[4/3] w-full object-cover"
          />
        </div>
      </div>
    </motion.section>
  );
}

export function RoomsSection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const publishedRooms = getPublishedRooms();

  return (
    <motion.section id="rooms" {...reveal} className="scroll-mt-24 py-20 md:py-28">
      <div className="hotel-container">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.rooms.title")}
          subtitle={t("sections.rooms.subtitle")}
          eyebrow={t("sections.rooms.eyebrow")}
        />
        <div className="grid gap-6 md:grid-cols-2">
          {publishedRooms.map((room) => {
            const photo = gallery.find((image) => image.key === room.photoKeys[0]);
            const size = publicValue(room.sizeM2);
            const sleeps = publicValue(room.sleeps);
            const beds = publicValue(room.beds);
            return (
              <Card
                key={room.id}
                className="group overflow-hidden border-border/80 bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                  {photo && (
                    <img
                      src={photo.url}
                      alt={photo.alt[locale]}
                      width="960"
                      height="540"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                    />
                  )}
                  <Badge
                    variant="secondary"
                    className="absolute bottom-4 start-4 rounded-full border border-card/70 px-3 py-1"
                  >
                    {t("room.roomDetails")}
                  </Badge>
                </div>
                <CardHeader className="gap-3 px-6 pb-3 pt-6">
                  <CardTitle className="font-display text-3xl font-semibold">
                    {room.name[locale]}
                  </CardTitle>
                  <div className="flex flex-wrap gap-2">
                    {size !== undefined && size !== null && (
                      <Badge variant="outline" className="rounded-full">
                        {t("room.size", { size })}
                      </Badge>
                    )}
                    {sleeps !== undefined && sleeps !== null && (
                      <Badge variant="outline" className="rounded-full">
                        {t("room.sleeps", { count: sleeps })}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="px-6 pb-5">
                  {beds && (
                    <p className="text-sm text-muted-foreground">
                      {t("room.bedDetails")}: {beds[locale]}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {room.features
                      .filter((feature) => feature.status === "verified")
                      .map((feature, index) => (
                        <span
                          key={`${room.id}-feature-${index}`}
                          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                        >
                          <Check className="size-3.5 text-brand-gold" aria-hidden="true" />
                          {feature.value[locale]}
                        </span>
                      ))}
                  </div>
                  <p className="mt-5 font-semibold text-primary">{t("room.priceOnRequest")}</p>
                </CardContent>
                <CardFooter className="px-6 pb-6">
                  <Button asChild className="w-full rounded-full">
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
      </div>
    </motion.section>
  );
}

export function RoomDetailSection({ room }: { room: Room }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const photos = room.photoKeys
    .map((key) => photoByKey(key))
    .filter((photo): photo is NonNullable<typeof photo> => Boolean(photo));
  const size = publicValue(room.sizeM2);
  const sleeps = publicValue(room.sleeps);
  const beds = publicValue(room.beds);
  const features = room.features.filter((feature) => feature.status === "verified");

  return (
    <motion.article {...reveal} className="py-14 md:py-20">
      <div className="hotel-container">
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

        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-3 sm:grid-cols-2">
            {photos.map((photo, index) => (
              <div
                key={photo.key}
                className={`overflow-hidden rounded-2xl bg-muted shadow-soft ${index === 0 ? "sm:col-span-2" : ""}`}
              >
                <img
                  src={photo.url}
                  alt={photo.alt[locale]}
                  width="1280"
                  height="720"
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className={`w-full object-cover ${index === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`}
                />
              </div>
            ))}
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
              {size !== undefined && size !== null && (
                <Badge variant="outline" className="rounded-full">
                  {t("room.size", { size })}
                </Badge>
              )}
              {sleeps !== undefined && sleeps !== null && (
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

        {photos.length > 1 && (
          <section className="mt-16" aria-labelledby="room-photos-title">
            <h2 id="room-photos-title" className="font-display text-3xl font-semibold">
              {t("room.photos")}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {photos.slice(1).map((photo) => (
                <div
                  key={`strip-${photo.key}`}
                  className="overflow-hidden rounded-xl bg-muted shadow-soft"
                >
                  <img
                    src={photo.url}
                    alt={photo.alt[locale]}
                    width="960"
                    height="540"
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ))}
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
  return (
    <motion.section id="amenities" {...reveal} className="scroll-mt-24 bg-muted/50 py-20 md:py-28">
      <div className="hotel-container">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.amenities.title")}
          subtitle={t("sections.amenities.subtitle")}
          eyebrow={t("sections.amenities.eyebrow")}
        />
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {publishedAmenities.map((amenity) => {
            const Icon = iconByName[amenity.icon as keyof typeof iconByName];
            if (!Icon || amenity.status !== "confirmed") return null;
            return (
              <div
                key={amenity.id}
                className="flex items-start gap-3 border-b border-border/70 pb-5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-card text-brand-gold shadow-soft">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="pt-1 text-sm leading-6 text-foreground">
                  {amenity.label[locale]}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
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
  const activeImage = activeIndex === null ? null : gallery[activeIndex];
  const showImage = (index: number) => setActiveIndex(index);
  const changeImage = (amount: number) => {
    if (activeIndex === null) return;
    setActiveIndex((activeIndex + amount + gallery.length) % gallery.length);
  };

  return (
    <motion.section id="gallery" {...reveal} className="scroll-mt-24 py-20 md:py-28">
      <div className="hotel-container">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.gallery.title")}
          subtitle={t("sections.gallery.subtitle")}
          eyebrow={t("sections.gallery.eyebrow")}
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-6 md:gap-4">
          {gallery.map((image, index) => (
            <button
              key={image.key}
              type="button"
              className={`group relative overflow-hidden rounded-xl bg-muted text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${index === 0 ? "col-span-2 row-span-2 aspect-square md:col-span-3 md:aspect-auto" : "aspect-[4/3] md:col-span-1"}`}
              onClick={() => showImage(index)}
              aria-label={t("gallery.openImage", { number: index + 1 })}
            >
              <img
                src={image.url}
                alt={image.alt[locale]}
                width="960"
                height="540"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/70 to-transparent p-4 pt-12 text-xs font-medium text-background">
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
                  <ArrowLeft className="rtl-flip" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full"
                  aria-label={t("gallery.next")}
                  onClick={() => changeImage(1)}
                >
                  <ArrowRight className="rtl-flip" aria-hidden="true" />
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
  return (
    <motion.section id="location" {...reveal} className="scroll-mt-24 bg-muted/50 py-20 md:py-28">
      <div className="hotel-container">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.location.title")}
          subtitle={t("sections.location.subtitle")}
          eyebrow={t("sections.location.eyebrow")}
        />
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col gap-4">
            <div className="min-h-[22rem] flex-1 overflow-hidden rounded-xl border border-border bg-card shadow-soft">
              <iframe
                title={t("location.mapTitle")}
                src={hotel.geo.mapEmbedUrl}
                className="h-full min-h-[22rem] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <EditorialPhoto
              imageKey="skyline"
              className="h-40 overflow-hidden rounded-xl bg-muted shadow-soft"
              imgClassName="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center rounded-xl border border-border bg-card p-7 shadow-soft md:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
              {t("location.address")}
            </p>
            <p className="mt-3 font-display text-3xl font-semibold">
              {hotel.address.localized[locale]}
            </p>
            <a
              href={hotel.geo.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              <MapPin className="size-4" aria-hidden="true" />
              {t("location.openMaps")}
              <ArrowRight className="size-4 rtl-flip" aria-hidden="true" />
            </a>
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
  const featuredRatings = ratings.filter(
    (rating) =>
      rating.status === "verified" &&
      (rating.platform === "Google" || rating.platform === "Booking.com"),
  );
  const reviews = featuredReviews.filter((review) => review.rating.status === "verified");
  return (
    <motion.section id="reviews" {...reveal} className="scroll-mt-24 py-20 md:py-28">
      <div className="hotel-container">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.reviews.title")}
          subtitle={t("sections.reviews.subtitle")}
          eyebrow={t("sections.reviews.eyebrow")}
        />
        <div className="mb-10 grid gap-4 sm:grid-cols-2">
          {featuredRatings.map((rating) => (
            <div
              key={rating.platform}
              className="flex items-center justify-between gap-4 border-y border-border py-5"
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
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((review) => (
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
  const publishedFaq = getPublishedFaq();
  return (
    <motion.section id="faq" {...reveal} className="scroll-mt-24 bg-muted/50 py-20 md:py-28">
      <div className="hotel-container max-w-4xl">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={t("sections.faq.title")}
          subtitle={t("sections.faq.subtitle")}
          eyebrow={t("sections.faq.eyebrow")}
        />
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
      </div>
    </motion.section>
  );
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
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1");
  const [roomId, setRoomId] = useState(
    publishedRooms.some((room) => room.id === initialRoom) ? (initialRoom ?? "any") : "any",
  );
  const selectedRoomData = publishedRooms.find((room) => room.id === roomId);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const phone = hotel.contact.landline;
  const email = publicValue(hotel.contact.email);

  const submitInquiry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError(t("booking.dateError"));
      return;
    }
    if (!whatsapp) return;
    const room = publishedRooms.find((item) => item.id === roomId);
    const url = bookingUrl(locale, {
      checkIn,
      checkOut,
      guests: Number(guests) || 1,
      roomName: room ? room.name[locale] : undefined,
      notes,
    });
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
    setError("");
  };

  return (
    <motion.section
      id="contact"
      {...reveal}
      className="scroll-mt-24 bg-secondary py-20 text-secondary-foreground md:py-28"
    >
      <div className="hotel-container">
        <SectionHeading
          inverse
          level={standalone ? 1 : 2}
          title={t("sections.contact.title")}
          subtitle={t("sections.contact.subtitle")}
          eyebrow={t("sections.contact.eyebrow")}
        />
        <div className="grid items-start gap-8 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="space-y-5 lg:pt-4">
            {phone && (
              <a
                href={`tel:${phone.value}`}
                className="flex items-center justify-between gap-4 border-b border-secondary-foreground/20 py-5 transition-colors hover:text-brand-gold"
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
                className="flex items-center justify-between gap-4 border-b border-secondary-foreground/20 py-5 transition-colors hover:text-brand-gold"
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
            <p className="max-w-sm pt-3 text-sm leading-7 text-secondary-foreground/80">
              {t("booking.availabilityNote")}
            </p>
          </div>
          <Card className="border-border/70 bg-card text-card-foreground shadow-lift">
            <CardHeader className="px-6 pb-4 pt-6 sm:px-8 sm:pt-8">
              <CardTitle className="font-display text-3xl">{t("booking.title")}</CardTitle>
            </CardHeader>
            <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
              <form className="grid gap-5 sm:grid-cols-2" onSubmit={submitInquiry} noValidate>
                <div className="grid gap-2">
                  <Label htmlFor="check-in">{t("booking.checkIn")}</Label>
                  <DatePicker
                    id="check-in"
                    value={checkIn}
                    onChange={(value) => {
                      setCheckIn(value);
                      if (checkOut && checkOut <= value) setCheckOut("");
                    }}
                    locale={locale}
                    placeholder={t("booking.datePlaceholder")}
                    invalid={Boolean(error)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="check-out">{t("booking.checkOut")}</Label>
                  <DatePicker
                    id="check-out"
                    value={checkOut}
                    onChange={setCheckOut}
                    locale={locale}
                    placeholder={t("booking.datePlaceholder")}
                    disabled={checkIn ? { before: addDays(parseISO(checkIn), 1) } : undefined}
                    invalid={Boolean(error)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="guests">{t("booking.guests")}</Label>
                  <Input
                    id="guests"
                    type="number"
                    min="1"
                    inputMode="numeric"
                    value={guests}
                    onChange={(event) => setGuests(event.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t("booking.roomType")}</Label>
                  <Select value={roomId} onValueChange={setRoomId}>
                    <SelectTrigger aria-label={t("booking.roomType")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">{t("booking.anyRoom")}</SelectItem>
                      {publishedRooms.map((room) => (
                        <SelectItem key={room.id} value={room.id}>
                          {room.name[locale]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="notes">{t("booking.notes")}</Label>
                  <Textarea
                    id="notes"
                    rows={4}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                </div>
                {selectedRoomData && selectedRoomData.id === roomId && (
                  <p className="sm:col-span-2 text-xs text-muted-foreground">
                    {t("booking.roomChoice")}: {selectedRoomData.name[locale]}
                  </p>
                )}
                {error && (
                  <p role="alert" className="sm:col-span-2 text-sm text-destructive">
                    {error}
                  </p>
                )}
                <div className="sm:col-span-2">
                  <Button type="submit" size="lg" className="w-full rounded-full">
                    {t("booking.submit")}
                    <ArrowRight className="rtl-flip" aria-hidden="true" />
                  </Button>
                  <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                    {t("booking.availabilityNote")}
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.section>
  );
}

export function SiteFooter() {
  const { t, locale } = useSiteCopy();
  return (
    <footer className="bg-background pb-24 pt-12 md:pb-10">
      <div className="hotel-container">
        <div className="flex flex-col gap-8 border-b border-border pb-9 md:flex-row md:items-center md:justify-between">
          <div>
            <LogoLockup />
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
              {hotel.address.localized[locale]}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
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
          <div className="flex items-center gap-2">
            <LanguageButton />
            <ThemeButton />
          </div>
        </div>
        <p className="pt-5 text-xs text-muted-foreground">
          {t("footer.copyright", { year: new Date().getFullYear() })} · {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}

export function FloatingNavigation() {
  const { t } = useSiteCopy();
  const items = [
    { id: "home", to: "/", icon: ArrowUpDown },
    { id: "rooms", to: "/rooms", icon: Bath },
    { id: "contact", to: "/contact", icon: MapPin },
  ];
  return (
    <nav
      className="fixed inset-x-0 bottom-3 z-30 mx-auto flex w-fit items-center gap-2 rounded-full border border-border/80 bg-card/90 p-2 shadow-lift backdrop-blur-xl md:hidden"
      aria-label={t("aria.mobileNavigation")}
    >
      {items.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
          activeProps={{
            className: "grid size-11 place-items-center rounded-full bg-muted text-primary",
          }}
          activeOptions={{ exact: true }}
          aria-label={t(`nav.${item.id}`)}
        >
          <item.icon className="size-5" aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}
