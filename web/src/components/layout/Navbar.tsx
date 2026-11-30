import React, { useEffect, useState } from "react";
import {
  Button,
  Drawer,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip
} from "@heroui/react";
import { Link, NavLink } from "react-router-dom";
import { AlertTriangle, Download, Lock, Smartphone } from "lucide-react";
import { useVakyamThemeLang } from "@/i18n/vakyamStrings";
import { useVoxBridge } from "@/context/VoxBridgeContext";
import {
  ANDROID_APK_FILENAME,
  ANDROID_APK_URL,
  ANDROID_APK_VERSION
} from "@/lib/appRelease";
import { trackSpotlight } from "@/lib/spotlight";
import { IrisMark } from "@/components/brand/IrisMark";
import {
  ArrowUpRightIcon,
  ChevronRight,
  MenuIcon,
  MoonIcon,
  SunIcon
} from "@/components/ui/Icons";

export const LanguageSwitch: React.FC<{ className?: string }> = ({
  className = ""
}) => {
  const { lang, setLang, t } = useVakyamThemeLang();

  return (
    <ToggleButtonGroup
      aria-label={t.nav.languageLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={new Set([lang])}
      onSelectionChange={(keys) => {
        const selected = Array.from(keys)[0];
        if (selected === "en" || selected === "mr") setLang(selected);
      }}
      size="sm"
      className={`rounded-full border border-[var(--hairline)] bg-[var(--bg-3)] p-0.5 ${className}`}
    >
      {[
        { id: "en", label: "EN", aria: "English" },
        { id: "mr", label: "मराठी", aria: "मराठी (Marathi)" }
      ].map((opt) => (
        <ToggleButton
          key={opt.id}
          id={opt.id}
          aria-label={opt.aria}
          className="h-10 min-w-12 rounded-full md:h-7 md:min-w-11 bg-transparent px-3 text-[13px] font-medium text-[var(--ink-3)] data-[selected=true]:bg-[var(--card)] data-[selected=true]:text-[var(--indigo-800)] data-[selected=true]:shadow-[inset_0_0_6px_rgba(0,0,0,0.08)]"
        >
          {opt.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};

export const Navbar: React.FC = () => {
  const { lang, theme, toggleTheme, t } = useVakyamThemeLang();
  const {
    roomCode,
    lastSource,
    lastLatencyMs,
    lastModelLabel,
    lastIsFallback,
    lastFallbackReason,
    lastIsSimulatedReplay
  } = useVoxBridge();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  // The bar turns solid once an 8px sentinel at the top of the page leaves the viewport.
  // Guarded so jsdom environments without IntersectionObserver never throw.
  useEffect(() => {
    if (
      typeof document === "undefined" ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }
    const sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.cssText =
      "position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none;visibility:hidden";
    document.body.prepend(sentinel);
    const io = new IntersectionObserver(([entry]) =>
      setSolid(!entry.isIntersecting)
    );
    io.observe(sentinel);
    return () => {
      io.disconnect();
      sentinel.remove();
    };
  }, []);

  const navItems = [
    { to: "/", label: t.nav.overview, end: true },
    { to: "/scene-lab", label: t.nav.sceneLab, end: false },
    { to: "/caregiver", label: t.nav.caregiver, end: false },
    { to: "/slp-studio", label: t.nav.slpStudio, end: false },
    { to: "/telemetry", label: t.nav.telemetry, end: false },
    { to: "/architecture", label: t.nav.architecture, end: false }
  ];

  const themeLabel =
    theme === "dark" ? t.nav.themeLabelLight : t.nav.themeLabelDark;

  const pillClasses = lastIsFallback
    ? "bg-[var(--yellow-50)] border-[var(--yellow-200)] text-[var(--yellow-700)]"
    : lastSource === "ON_DEVICE"
    ? "bg-[var(--green-50)] border-[var(--green-200)] text-[var(--green-600)]"
    : "bg-[var(--indigo-50)] border-[var(--indigo-200)] text-[var(--indigo-800)]";

  const dotClasses = lastIsFallback
    ? "bg-[var(--orange)]"
    : lastSource === "ON_DEVICE"
    ? "bg-[var(--green-600)]"
    : "bg-[var(--indigo-600)]";

  const ctaLabel = lang === "mr" ? "दृश्य प्रयोगशाळा उघडा" : "Open Scene Lab";
  const downloadLabel =
    lang === "mr"
      ? `अ‍ॅप डाउनलोड करा (${ANDROID_APK_VERSION})`
      : `Download App (${ANDROID_APK_VERSION})`;

  return (
    <>
      <a href="#main-content" className="skip-to-content">
        {lang === "mr" ? "मुख्य भागाकडे जा" : "Skip to content"}
      </a>

      <header className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]">
        {/* Live Provenance Ticker */}
        <div className="ticker-bar relative flex min-h-9 flex-wrap items-center justify-center gap-2 px-3 py-1 text-[12px]">
          <div
            data-testid="live-provenance-pill"
            title={lastFallbackReason || lastModelLabel}
            className={`inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] leading-tight transition-colors ${pillClasses}`}
          >
            <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
            <span className="font-semibold truncate max-w-[230px] sm:max-w-none">
              {lastIsFallback ? (
                <span className="inline-flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  DEMO_FALLBACK · {lastModelLabel}
                </span>
              ) : lastIsSimulatedReplay ? (
                <span>
                  {lastSource === "ON_DEVICE" ? "ON_DEVICE" : "IN_CLOUD"} ·
                  REPLAY_SIMULATED · {lastModelLabel}
                </span>
              ) : lastSource === "ON_DEVICE" ? (
                `ON_DEVICE · ${lastModelLabel}`
              ) : (
                `IN_CLOUD · ${lastModelLabel}`
              )}
            </span>
            <span className="opacity-50">·</span>
            <span>{lastLatencyMs}ms</span>
            <span className="hidden sm:inline opacity-50">·</span>
            <span className="hidden sm:inline font-semibold">
              {lastIsFallback
                ? "Fallback Active"
                : lastSource === "ON_DEVICE"
                ? "$0.00"
                : "Cloud Call"}
            </span>
            <span className="opacity-50">·</span>
            <span className="inline-flex items-center gap-1 font-medium">
              <Lock className="h-3 w-3 shrink-0" /> 0B Raw PII
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--hairline-strong)] bg-[var(--card)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--indigo-800)]">
            <Smartphone className="h-3 w-3 shrink-0 text-[var(--indigo-600)]" />
            Room: {roomCode}
          </span>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className={`nav-layer ${solid ? "is-on" : ""}`}
          />
          <nav
            aria-label="Primary navigation"
            className="container-x relative flex h-[68px] items-center justify-between gap-3"
          >
            <Link
              to="/"
              className="flex min-h-11 shrink-0 items-center gap-2 rounded-full whitespace-nowrap text-[var(--ink)] no-underline"
            >
              <IrisMark size={26} />
              <span
                translate="no"
                className="font-display text-[22px] leading-none font-medium tracking-[-0.02em]"
              >
                VoxBridge
              </span>
            </Link>

            <div className="hidden items-center gap-0.5 lg:flex xl:gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `whitespace-nowrap rounded-full px-2.5 py-2 text-[14px] no-underline transition-colors duration-200 xl:px-3.5 ${
                      isActive
                        ? "bg-[var(--indigo-100)] font-medium text-[var(--indigo-900)]"
                        : "text-[var(--ink-2)] hover:text-[var(--indigo-800)]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <LanguageSwitch className="hidden sm:inline-flex" />

              <Tooltip delay={400}>
                <Button
                  isIconOnly
                  variant="ghost"
                  size="sm"
                  aria-label={themeLabel}
                  onPress={toggleTheme}
                  className="h-11 w-11 rounded-full text-[var(--ink-3)] hover:text-[var(--ink)] md:h-10 md:w-10"
                >
                  {theme === "dark" ? (
                    <SunIcon size={18} />
                  ) : (
                    <MoonIcon size={18} />
                  )}
                </Button>
                <Tooltip.Content placement="bottom">
                  <span className="text-xs">{themeLabel}</span>
                </Tooltip.Content>
              </Tooltip>

              <Link
                to="/scene-lab"
                onPointerMove={trackSpotlight}
                className="btn-hero btn-hero-filled spotlight hidden !min-h-10 shrink-0 items-center gap-2 whitespace-nowrap !px-4 !text-[14px] no-underline sm:inline-flex"
              >
                <span
                  className="gaze-dot h-2 w-2 rounded-full bg-[var(--orange)]"
                  aria-hidden="true"
                />
                <span>{ctaLabel}</span>
                <ArrowUpRightIcon size={15} className="arrow" />
              </Link>

              <div className="lg:hidden">
                <Drawer>
                  <Button
                    isIconOnly
                    variant="ghost"
                    size="sm"
                    aria-label={t.nav.openMenu}
                    onPress={() => setIsMenuOpen(true)}
                    className="h-11 w-11 rounded-full text-[var(--ink)]"
                  >
                    <MenuIcon size={20} />
                  </Button>

                  <Drawer.Backdrop
                    variant="blur"
                    isOpen={isMenuOpen}
                    onOpenChange={setIsMenuOpen}
                  >
                    <Drawer.Content placement="right">
                      <Drawer.Dialog className="bg-[var(--bg)] text-[var(--ink)]">
                        <Drawer.CloseTrigger aria-label={t.nav.closeMenu} />
                        <Drawer.Header className="pt-6">
                          <div className="flex items-center gap-2.5">
                            <IrisMark size={26} />
                            <Drawer.Heading className="font-display text-2xl font-medium tracking-[-0.02em]">
                              VoxBridge
                            </Drawer.Heading>
                          </div>
                          <p className="mt-2 text-sm text-[var(--ink-3)]">
                            {t.nav.brandSub} · Room {roomCode}
                          </p>
                        </Drawer.Header>

                        <Drawer.Body className="py-2">
                          <ul className="flex flex-col">
                            {navItems.map((item) => (
                              <li key={item.to} className="hairline-b">
                                <NavLink
                                  to={item.to}
                                  end={item.end}
                                  onClick={() => setIsMenuOpen(false)}
                                  className={({ isActive }) =>
                                    `flex min-h-[56px] w-full items-center justify-between text-left font-display text-[22px] no-underline ${
                                      isActive
                                        ? "text-[var(--indigo-800)]"
                                        : "text-[var(--ink)]"
                                    }`
                                  }
                                >
                                  {item.label}
                                  <ChevronRight
                                    size={18}
                                    className="text-[var(--indigo-600)]"
                                  />
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        </Drawer.Body>

                        <Drawer.Footer className="flex flex-col items-stretch gap-3 pb-8">
                          <LanguageSwitch className="self-start" />
                          <a
                            href={ANDROID_APK_URL}
                            download={ANDROID_APK_FILENAME}
                            rel="noopener noreferrer"
                            onClick={() => setIsMenuOpen(false)}
                            className="btn-hero btn-hero-indigo inline-flex w-full items-center justify-center gap-2 rounded-full no-underline"
                          >
                            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{downloadLabel}</span>
                          </a>
                          <Link
                            to="/scene-lab"
                            onClick={() => setIsMenuOpen(false)}
                            className="btn-hero btn-hero-filled inline-flex w-full items-center justify-center gap-2 rounded-full no-underline"
                          >
                            <span
                              className="gaze-dot h-2 w-2 rounded-full bg-[var(--orange)]"
                              aria-hidden="true"
                            />
                            <span>{ctaLabel}</span>
                            <ArrowUpRightIcon size={16} className="arrow" />
                          </Link>
                        </Drawer.Footer>
                      </Drawer.Dialog>
                    </Drawer.Content>
                  </Drawer.Backdrop>
                </Drawer>
              </div>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
};
