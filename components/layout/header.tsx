"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import NextLink from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Menu, X, ChevronDown, Phone, ArrowRight, LayoutDashboard, LogIn, LogOut, UserRound } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import { AGENCY_CONFIG } from "@/lib/content";
import { productNavSections } from "@/lib/products/nav";
import { AUDIENCE_IDS } from "@/lib/products/types";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LiquidGradientButton } from "@/components/ui/GitHubButton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type MenuItem = {
  label: string;
  href: string;
};

type MenuSection = {
  id: string;
  label: string;
  basePath: string;
  items: MenuItem[];
};

type NavigationItem = {
  id: string;
  label: string;
  href?: string;
  items?: MenuItem[];
};

const productSections: MenuSection[] = productNavSections;

const navLinkClass =
  "inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-foreground transition-colors hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4";

const navLinkActiveClass = "text-accent-text underline decoration-accent decoration-2 underline-offset-4";

function AccountControl({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("nav");
  const { data: session, status } = useSession();
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const user = session?.user;
  const image = user?.image;

  if (status === "loading") {
    return <span className="size-10 shrink-0" aria-hidden />;
  }

  if (user) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          type="button"
          className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-foreground transition-colors hover:border-accent hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={t("accountMenu")}
        >
          {image && image !== failedImage ? (
            <img src={image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" onError={() => setFailedImage(image)} />
          ) : (
            <UserRound size={19} aria-hidden />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="z-[60]">
          {user.role === "ADMIN" && (
            <DropdownMenuItem asChild>
              <NextLink href="/admin"><LayoutDashboard aria-hidden /> {t("dashboard")}</NextLink>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => void signOut({ callbackUrl: window.location.href })}>
            <LogOut aria-hidden /> {t("signOut")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }


  return (
    <NextLink
      href="/auth/signin"
      className={'inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border bg-card text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ' + (compact ? "w-10 sm:w-auto sm:px-3" : "px-3")}
    >
      <LogIn size={17} aria-hidden />
      <span className={compact ? "sr-only sm:not-sr-only" : undefined}>{t("signIn")}</span>
    </NextLink>
  );
}

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function isActiveGroup(pathname: string, items: MenuItem[] = []) {
  return items.some((item) => isActivePath(pathname, item.href));
}

function localizeProductNavItemLabel(
  tProducts: ReturnType<typeof useTranslations<"products">>,
  href: string,
  fallback: string,
) {
  if (href.endsWith("/case-studies")) {
    return tProducts("nav.caseStudies");
  }

  const segment = href.split("/").filter(Boolean).pop() ?? "";
  if ((AUDIENCE_IDS as readonly string[]).includes(segment)) {
    return tProducts(`nav.audiences.${segment}`);
  }

  return fallback;
}

function ProductsMegaDropdown({
  isOpen,
  onOpen,
  onClose,
}: {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("header");
  const tProducts = useTranslations("products");
  const pathname = usePathname();
  const active = isActiveGroup(
    pathname,
    productSections.flatMap((section) => [
      { label: section.label, href: section.basePath },
      ...section.items,
    ]),
  );

  return (
    <div
      className="group relative"
      onMouseEnter={onOpen}
      onMouseLeave={onClose}
    >
      <button
        type="button"
        onFocus={onOpen}
        className={`${navLinkClass} ${active ? navLinkActiveClass : ""}`}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {t("products")}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* Viewport-anchored panel — never clips against the Products trigger edge */}
      <div
        onMouseEnter={onOpen}
        onMouseLeave={onClose}
        className={`
          fixed inset-x-0 top-14 z-50
          px-4 pt-3 transition-all duration-200 sm:top-17 sm:px-6 lg:px-8
          ${
            isOpen
              ? "pointer-events-auto visible opacity-100"
              : "pointer-events-none invisible opacity-0"
          }
        `}
      >
        <div className="mx-auto max-w-[1600px]">
          <div
            className={`origin-top overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl shadow-shadow-ink/10 transition-transform duration-200 dark:shadow-shadow-ink/40 ${
              isOpen ? "translate-y-0" : "translate-y-2"
            }`}
          >
            <div className="border-b border-border/70 px-5 py-4 sm:px-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {t("productsEyebrow")}
              </p>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                {t("productsDescription")}
              </p>
            </div>

            <div className="max-h-[min(70vh,640px)] overflow-y-auto overflow-x-hidden p-3">
              <div className="grid grid-cols-2 gap-1 md:grid-cols-3 xl:grid-cols-5">
                {productSections.map((section) => {
                  const sectionActive = isActivePath(
                    pathname,
                    section.basePath,
                  );
                  const sectionLabel = tProducts(`items.${section.id}.name`);

                  return (
                    <div
                      key={section.id}
                      className="min-w-0 rounded-xl p-3 transition-colors hover:bg-muted/60"
                    >
                      <Link
                        href={section.basePath}
                        className={`group/title flex min-h-11 items-start justify-between gap-2 text-sm font-semibold leading-5 transition-colors hover:text-accent-text ${
                          sectionActive ? "text-accent-text" : "text-foreground"
                        }`}
                      >
                        <span className="text-balance">{sectionLabel}</span>
                        <ArrowRight
                          size={15}
                          className="mt-0.5 shrink-0 -translate-x-1 opacity-0 transition-all group-hover/title:translate-x-0 group-hover/title:opacity-100"
                        />
                      </Link>

                      <div className="mt-3 space-y-0.5 border-t border-border/70 pt-3">
                        {section.items.map((item) => {
                          const itemActive = isActivePath(pathname, item.href);
                          const itemLabel = localizeProductNavItemLabel(
                            tProducts,
                            item.href,
                            item.label,
                          );

                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              className={`block rounded-lg px-2 py-2 text-xs font-medium leading-4 transition-colors hover:bg-background hover:text-accent-text ${
                                itemActive
                                  ? "text-accent-text"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {itemLabel}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DesktopDropdown({
  item,
  align = "start",
  isOpen,
  onOpen,
  onClose,
}: {
  item: NavigationItem;
  align?: "start" | "end" | "center";
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const active = isActiveGroup(pathname, item.items);

  const panelAlign =
    align === "end"
      ? "left-auto right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0";

  return (
    <div
      className="group relative"
      onMouseEnter={onOpen}
      onMouseLeave={onClose}
    >
      <button
        type="button"
        onFocus={onOpen}
        className={`${navLinkClass} ${active ? navLinkActiveClass : ""}`}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {item.label}
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <div
        onMouseEnter={onOpen}
        onMouseLeave={onClose}
        className={`
          absolute top-full z-50 w-[min(320px,calc(100vw-2rem))]
          pt-4 opacity-0 transition-all duration-200
          ${isOpen ? "visible translate-y-0 opacity-100" : "invisible translate-y-3"}
          ${panelAlign}
        `}
      >
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card p-2 text-card-foreground shadow-2xl shadow-shadow-ink/10 dark:shadow-shadow-ink/40">
          <div className="border-b border-border/70 px-3 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {item.label}
            </p>
          </div>

          <div className="max-h-[min(60vh,420px)] overflow-y-auto py-2">
            {item.items?.map((subItem) => {
              const itemActive = isActivePath(pathname, subItem.href);

              return (
                <Link
                  key={subItem.href}
                  href={subItem.href}
                  className={`group/link flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    itemActive ? "text-accent-text" : "text-foreground"
                  }`}
                >
                  <span className="pr-2">{subItem.label}</span>
                  <ArrowRight
                    size={15}
                    className="shrink-0 translate-x-1 opacity-0 transition-all group-hover/link:translate-x-0 group-hover/link:opacity-100"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const t = useTranslations("header");
  const tNav = useTranslations("nav");
  const tProducts = useTranslations("products");
  const pathname = usePathname();

  const serviceItems: MenuItem[] = [
    {
      label: t("services.fixMySearchResults"),
      href: "/services/fix-my-search-results",
    },
    {
      label: t("services.personalReputationManagement"),
      href: "/services/personal-reputation-management",
    },
    {
      label: t("services.businessReputationManagement"),
      href: "/services/business-reputation-management",
    },
    {
      label: t("services.aiReputationManagement"),
      href: "/services/ai-reputation-management",
    },
    {
      label: t("services.executiveBranding"),
      href: "/services/executive-branding",
    },
    {
      label: t("services.reviewManagement"),
      href: "/services/review-management",
    },
    { label: t("services.redditRemoval"), href: "/services/reddit-removal" },
    { label: t("services.wikipedia"), href: "/services/wikipedia" },
    { label: t("services.googleMapsSeo"), href: "/services/google-maps-seo" },
    {
      label: t("services.earnedMediaMarketing"),
      href: "/services/earned-media-marketing",
    },
    {
      label: t("services.expertWitnessServices"),
      href: "/services/expert-witness-services",
    },
  ];

  const consultingItems: MenuItem[] = [
    {
      label: t("consulting.reputationConsulting"),
      href: "/consulting/reputation-consulting",
    },
    {
      label: t("consulting.contentIdeaGeneration"),
      href: "/consulting/content-idea-generation",
    },
    { label: t("consulting.branding"), href: "/consulting/branding" },
    {
      label: t("consulting.crisisManagement"),
      href: "/consulting/crisis-management",
    },
    {
      label: t("consulting.generativeEngineOptimization"),
      href: "/consulting/generative-engine-optimization",
    },
    {
      label: t("consulting.publicRelations"),
      href: "/consulting/public-relations",
    },
  ];

  const aboutItems: MenuItem[] = [
    { label: t("about.ourStory"), href: "/about/our-story" },
    {
      label: t("about.yourOnlineReputation"),
      href: "/about/your-online-reputation",
    },
    { label: t("about.whyUs"), href: "/about/why-us" },
    { label: t("about.caseStudies"), href: "/about/case-studies" },
    { label: t("about.concern"), href: "/about/concern" },
    { label: t("about.faq"), href: "/about/faq" },
    { label: t("about.resources"), href: "/resources" },
  ];

  const navigationItems: NavigationItem[] = [
    { id: "services", label: t("services.label"), items: serviceItems },
    { id: "consulting", label: t("consulting.label"), items: consultingItems },
    { id: "about", label: t("about.label"), items: aboutItems },
  ];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);

  const [activeProductSection, setActiveProductSection] = useState<
    string | null
  >(null);

  const [openDesktopDropdown, setOpenDesktopDropdown] = useState<
    string | null
  >(null);

  const reduced = useReducedMotion() ?? false;

  const phoneNumber = AGENCY_CONFIG.phone || "+1 (800) 555-0199";

  const phoneHref = `tel:${phoneNumber.replace(/[^+\d]/g, "")}`;

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setActiveSubmenu(null);
    setActiveProductSection(null);
  };

  const toggleMobileSubmenu = (id: string) => {
    setActiveSubmenu((current) => (current === id ? null : id));
  };

  const toggleProductSection = (id: string) => {
    setActiveProductSection((current) => (current === id ? null : id));
  };

  const closeDesktopDropdownTimeout = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);

  const openDesktopDropdownMenu = (id: string) => {
    if (closeDesktopDropdownTimeout.current) {
      clearTimeout(closeDesktopDropdownTimeout.current);
      closeDesktopDropdownTimeout.current = null;
    }
    setOpenDesktopDropdown(id);
  };

  const closeDesktopDropdownMenu = () => {
    if (closeDesktopDropdownTimeout.current) {
      clearTimeout(closeDesktopDropdownTimeout.current);
    }
    closeDesktopDropdownTimeout.current = setTimeout(() => {
      setOpenDesktopDropdown(null);
    }, 350);
  };

  useEffect(() => {
    return () => {
      if (closeDesktopDropdownTimeout.current) {
        clearTimeout(closeDesktopDropdownTimeout.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!openDesktopDropdown) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDesktopDropdown(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDesktopDropdown]);

  useEffect(() => {
    setOpenDesktopDropdown(null);
  }, [pathname]);

  const isHomeActive = pathname === "/";
  const isBlogActive = isActivePath(pathname, "/blog");

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-xl supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex min-h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:min-h-20 sm:gap-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3"
          aria-label={`${AGENCY_CONFIG.shortName} home`}
        >
          <div className="relative">
            <Image
              src="/images/logo-mark.webp"
              alt={AGENCY_CONFIG.shortName}
              width={44}
              height={44}
              priority
              className="size-11 shrink-0 rounded-xl object-contain transition-all duration-500 group-hover:scale-105 group-hover:drop-shadow-[0_0_18px_color-mix(in_srgb,var(--accent)_45%,transparent)]"
            />

            <div className="absolute inset-0 -z-10 rounded-xl bg-accent/15 opacity-0 blur-xl transition-all duration-500 group-hover:opacity-100" />
          </div>

          <div className="hidden flex-col 2xl:flex">
            <span className="font-display bg-gradient-to-r from-foreground via-foreground to-accent bg-clip-text text-xl font-bold leading-none tracking-tight text-transparent transition-all duration-300 group-hover:from-accent group-hover:via-accent group-hover:to-brand-orange">
              {AGENCY_CONFIG.shortName}
            </span>

            <span className="mt-1 max-w-40 text-[11px] font-semibold leading-tight tracking-[0.18em] uppercase text-muted-foreground transition-colors duration-300 group-hover:text-accent-text">
              {AGENCY_CONFIG.tagline}
            </span>
          </div>
        </Link>

        <nav
          className="hidden flex-1 items-center justify-center gap-3 xl:flex 2xl:gap-4"
          aria-label={tNav("primaryNavigation")}
        >
          <ProductsMegaDropdown
            isOpen={openDesktopDropdown === "products"}
            onOpen={() => openDesktopDropdownMenu("products")}
            onClose={closeDesktopDropdownMenu}
          />

          {navigationItems.map((item) => (
            <DesktopDropdown
              key={item.id}
              item={item}
              align={item.id === "about" ? "end" : "start"}
              isOpen={openDesktopDropdown === item.id}
              onOpen={() => openDesktopDropdownMenu(item.id)}
              onClose={closeDesktopDropdownMenu}
            />
          ))}

          <Link
            href="/blog"
            className={`${navLinkClass} ${isBlogActive ? navLinkActiveClass : ""}`}
          >
            {t("blog")}
          </Link>
        </nav>

        <div className="hidden shrink-0 items-center gap-2 xl:flex 2xl:gap-3">
          <ThemeToggle />

          <LanguageSwitcher />

          <AccountControl />

          <Link
            href="/onbording"
            className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <LiquidGradientButton className="text-base font-bold sm:text-[15px]">
              {t("freeConsultation")}
            </LiquidGradientButton>
          </Link>

          <a
            href={phoneHref}
            className="group flex items-center gap-2 rounded-xl px-1.5 py-2 text-sm font-semibold text-foreground transition-colors hover:text-accent-text 2xl:px-2"
            aria-label={tNav("callPhone", { phone: phoneNumber })}
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-muted transition-colors group-hover:bg-accent/10">
              <Phone size={16} aria-hidden="true" />
            </span>

            <span className="hidden 2xl:inline">{phoneNumber}</span>
          </a>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle />

          <LanguageSwitcher />

          <AccountControl compact />

          <a
            href={phoneHref}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-accent hover:text-accent-text"
            aria-label={tNav("callPhone", { phone: phoneNumber })}
          >
            <Phone size={18} />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((current) => !current)}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-accent hover:bg-muted hover:text-accent-text"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? tNav("closeMenu") : tNav("openMenu")}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={
              reduced
                ? false
                : {
                    opacity: 0,
                    height: 0,
                  }
            }
            animate={{
              opacity: 1,
              height: "auto",
            }}
            exit={
              reduced
                ? undefined
                : {
                    opacity: 0,
                    height: 0,
                  }
            }
            transition={{
              duration: 0.25,
              ease: "easeInOut",
            }}
            className="overflow-hidden border-t border-border bg-background xl:hidden"
          >
            <nav
              className="mx-auto max-h-[calc(100vh-5rem)] max-w-7xl overflow-y-auto px-4 py-4 sm:px-6"
              aria-label={tNav("mobileNavigation")}
            >
              <Link
                href="/"
                onClick={closeMobileMenu}
                className={`flex min-h-12 items-center rounded-xl px-3 font-medium transition-colors hover:bg-muted hover:text-accent-text ${
                  isHomeActive ? "text-accent-text" : "text-foreground"
                }`}
              >
                {t("home")}
              </Link>

              <div className="mt-1 overflow-hidden rounded-xl border border-transparent">
                <button
                  type="button"
                  onClick={() => toggleMobileSubmenu("products")}
                  className="flex min-h-12 w-full items-center justify-between gap-4 rounded-xl px-3 text-left font-medium text-foreground transition-colors hover:bg-muted hover:text-accent-text"
                  aria-expanded={activeSubmenu === "products"}
                  aria-controls="products-mobile-submenu"
                >
                  <span>{t("products")}</span>

                  <ChevronDown
                    size={17}
                    className={`shrink-0 transition-transform duration-200 ${
                      activeSubmenu === "products" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {activeSubmenu === "products" && (
                    <motion.div
                      id="products-mobile-submenu"
                      initial={
                        reduced
                          ? false
                          : {
                              opacity: 0,
                              height: 0,
                            }
                      }
                      animate={{
                        opacity: 1,
                        height: "auto",
                      }}
                      exit={
                        reduced
                          ? undefined
                          : {
                              opacity: 0,
                              height: 0,
                            }
                      }
                      className="overflow-hidden"
                    >
                      <div className="mx-3 mb-3 space-y-2 border-l border-border pl-3">
                        {productSections.map((section) => {
                          const isSectionOpen =
                            activeProductSection === section.id;
                          const sectionLabel = tProducts(
                            `items.${section.id}.name`,
                          );

                          return (
                            <div
                              key={section.id}
                              className="overflow-hidden rounded-xl bg-muted/40"
                            >
                              <button
                                type="button"
                                onClick={() => toggleProductSection(section.id)}
                                className="flex min-h-11 w-full items-center justify-between gap-3 px-3 text-left text-sm font-semibold text-foreground transition-colors hover:text-accent-text"
                                aria-expanded={isSectionOpen}
                              >
                                <span>{sectionLabel}</span>

                                <ChevronDown
                                  size={15}
                                  className={`shrink-0 transition-transform ${
                                    isSectionOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </button>

                              <AnimatePresence initial={false}>
                                {isSectionOpen && (
                                  <motion.div
                                    initial={
                                      reduced
                                        ? false
                                        : {
                                            opacity: 0,
                                            height: 0,
                                          }
                                    }
                                    animate={{
                                      opacity: 1,
                                      height: "auto",
                                    }}
                                    exit={
                                      reduced
                                        ? undefined
                                        : {
                                            opacity: 0,
                                            height: 0,
                                          }
                                    }
                                    className="overflow-hidden"
                                  >
                                    <div className="space-y-1 border-t border-border/60 px-2 py-2">
                                      <Link
                                        href={section.basePath}
                                        onClick={closeMobileMenu}
                                        className="block rounded-lg px-3 py-2 text-sm font-semibold text-accent-text hover:bg-background"
                                      >
                                        {t("viewAll")}
                                      </Link>

                                      {section.items.map((item) => {
                                        const itemActive = isActivePath(
                                          pathname,
                                          item.href,
                                        );
                                        const itemLabel =
                                          localizeProductNavItemLabel(
                                            tProducts,
                                            item.href,
                                            item.label,
                                          );

                                        return (
                                          <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={closeMobileMenu}
                                            className={`block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-background hover:text-accent-text ${
                                              itemActive
                                                ? "text-accent-text"
                                                : "text-muted-foreground"
                                            }`}
                                          >
                                            {itemLabel}
                                          </Link>
                                        );
                                      })}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-1 space-y-1">
                {navigationItems.map((item) => {
                  const isOpen = activeSubmenu === item.id;

                  return (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-xl border border-transparent"
                    >
                      <button
                        type="button"
                        onClick={() => toggleMobileSubmenu(item.id)}
                        className="flex min-h-12 w-full items-center justify-between gap-4 rounded-xl px-3 text-left font-medium text-foreground transition-colors hover:bg-muted hover:text-accent-text"
                        aria-expanded={isOpen}
                        aria-controls={`${item.id}-mobile-submenu`}
                      >
                        <span>{item.label}</span>

                        <ChevronDown
                          size={17}
                          className={`shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={`${item.id}-mobile-submenu`}
                            initial={
                              reduced
                                ? false
                                : {
                                    opacity: 0,
                                    height: 0,
                                  }
                            }
                            animate={{
                              opacity: 1,
                              height: "auto",
                            }}
                            exit={
                              reduced
                                ? undefined
                                : {
                                    opacity: 0,
                                    height: 0,
                                  }
                            }
                            transition={{
                              duration: 0.2,
                            }}
                            className="overflow-hidden"
                          >
                            <div className="mx-3 mb-3 space-y-1 border-l border-border pl-3">
                              {item.items?.map((subItem) => {
                                const itemActive = isActivePath(
                                  pathname,
                                  subItem.href,
                                );

                                return (
                                  <Link
                                    key={subItem.href}
                                    href={subItem.href}
                                    onClick={closeMobileMenu}
                                    className={`block rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-muted hover:text-accent-text ${
                                      itemActive
                                        ? "text-accent-text"
                                        : "text-muted-foreground"
                                    }`}
                                  >
                                    {subItem.label}
                                  </Link>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              <Link
                href="/blog"
                onClick={closeMobileMenu}
                className={`mt-1 flex min-h-12 items-center rounded-xl px-3 font-medium transition-colors hover:bg-muted hover:text-accent-text ${
                  isBlogActive ? "text-accent-text" : "text-foreground"
                }`}
              >
                {t("blog")}
              </Link>

              <div className="mt-5 border-t border-border pt-5">
                <Link
                  href="/onbording"
                  onClick={closeMobileMenu}
                  className="block"
                >
                  <LiquidGradientButton className="h-12 w-full">
                    {t("freeConsultation")}
                  </LiquidGradientButton>
                </Link>

                <a
                  href={phoneHref}
                  className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 font-semibold text-foreground transition-colors hover:border-accent hover:text-accent-text"
                >
                  <Phone size={17} />
                  <span>{phoneNumber}</span>
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
