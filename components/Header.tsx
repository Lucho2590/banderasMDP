"use client";

import Link from "next/link";
import Image from "next/image";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Factory,
  LayoutGrid,
  Landmark,
  Phone,
  Search,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import CartDrawer from "./CartDrawer";
import { PHONE, PHONE_DISPLAY, YEARS_EXPERIENCE } from "@/lib/contact";
import { useShopCategories } from "@/lib/shop";
import CategoryThumb from "./CategoryThumb";

/**
 * "Nosotros" apunta al bloque de la home: no existe una página /nosotros.
 * /promociones y /clientes existen pero están deliberadamente fuera del nav.
 */
const navItems = [
  { href: "/", label: "Inicio", match: (p: string) => p === "/" },
  { href: "/tienda", label: "Tienda", match: (p: string) => p.startsWith("/tienda") },
  { href: "/#nosotros", label: "Nosotros", match: () => false },
  { href: "/contacto", label: "Contacto", match: (p: string) => p.startsWith("/contacto") },
];

const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { getCartItemsCount } = useCart();
  const cartItemsCount = getCartItemsCount();
  const megaRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  // Borde inferior del header: el menú mobile se abre justo debajo.
  const [menuTop, setMenuTop] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cerrar menús al navegar.
  useEffect(() => {
    setIsMenuOpen(false);
    setIsMegaOpen(false);
  }, [pathname]);

  // Menú mobile: el header queda fijo, la página de fondo se desenfoca y no
  // scrollea. Sólo se bloquea el <body> (su overflow pasa al viewport): si
  // también se bloquea <html>, el body se vuelve contenedor de scroll y el
  // header sticky deja de estar fijo.
  useEffect(() => {
    if (!isMenuOpen) return;
    const measure = () => setMenuTop(headerRef.current?.getBoundingClientRect().bottom ?? 0);
    measure();
    const { body, documentElement: html } = document;
    const prev = { body: body.style.overflow, pad: body.style.paddingRight };
    const scrollbar = window.innerWidth - html.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("resize", measure);
    window.addEventListener("keydown", onKey);
    return () => {
      body.style.overflow = prev.body;
      body.style.paddingRight = prev.pad;
      window.removeEventListener("resize", measure);
      window.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen]);

  // Mega-menú: cerrar con clic afuera o Escape.
  useEffect(() => {
    if (!isMegaOpen) return;
    const onDown = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setIsMegaOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMegaOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isMegaOpen]);

  const cartBadge = cartItemsCount > 0 && (
    <motion.span
      key={cartItemsCount}
      initial={{ scale: 0.4 }}
      animate={{ scale: 1 }}
      className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-reflection-600 px-1 text-[11px] font-bold text-white"
    >
      {cartItemsCount}
    </motion.span>
  );

  return (
    <MotionConfig reducedMotion="user">
      <AnnouncementBar />

      <header
        ref={headerRef}
        className={`sticky top-0 z-50 w-full border-b bg-white transition-shadow duration-300 ${
          scrolled ? "border-brand-border shadow-md" : "border-brand-border-light"
        }`}
      >
        {/* Fila principal */}
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex h-16 items-center gap-3 lg:h-[78px] lg:gap-6">
            {/* Logo: "flota" sobre el header. La punta izquierda de la onda
                (≈79.6% de la altura del PNG) cae justo sobre el borde de esta fila.
                Mobile:  top 18 + 58 * 0.796 ≈ 64 · Desktop: top 6 + 90 * 0.796 ≈ 78 */}
            <Link
              href="/"
              aria-label="Banderas MDP — Inicio"
              className="group relative z-10 w-[min(168px,48vw)] flex-shrink-0 self-stretch lg:w-[262px]"
            >
              <Image
                src="/brand/banderasmdp-logo.png"
                alt="Banderas MDP"
                width={485}
                height={167}
                priority
                className="absolute left-0 top-[calc(64px-min(58px,16.5vw)*0.796)] h-[min(58px,16.5vw)] w-auto max-w-none origin-left drop-shadow-[0_3px_6px_rgba(6,75,135,0.18)] transition-transform group-hover:scale-[1.03] lg:top-[6px] lg:h-[90px]"
              />
            </Link>

            <div className="hidden flex-1 lg:block">
              <Suspense fallback={<SearchBox />}>
                <SearchBoxFromUrl />
              </Suspense>
            </div>

            <div className="ml-auto flex items-center gap-1.5 lg:gap-2.5">
              <button
                onClick={() => setIsCartOpen(true)}
                aria-label="Carrito de compras"
                className="relative grid h-10 w-10 place-items-center rounded-xl text-brand-text-primary transition-colors hover:text-sky-reflection-600 lg:h-[46px] lg:w-[46px] lg:border-[1.5px] lg:border-brand-border lg:hover:border-sky-reflection-600"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartBadge}
              </button>

              <Link
                href="/contacto"
                className="hidden h-[46px] items-center rounded-xl bg-sky-reflection-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-reflection-700 lg:inline-flex"
              >
                Pedir presupuesto
              </Link>

              {/* Hamburguesa que se transforma en X */}
              <button
                className={`rounded-lg p-2 text-brand-text-primary transition-colors duration-200 lg:hidden ${
                  isMenuOpen ? "bg-brand-bg-secondary" : "hover:bg-brand-bg-secondary"
                }`}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={isMenuOpen}
              >
                <span className="relative block h-6 w-6" aria-hidden>
                  <motion.span
                    className="absolute left-[3px] top-[11px] h-0.5 w-[18px] rounded-full bg-current"
                    initial={false}
                    animate={isMenuOpen ? { y: 0, rotate: 45 } : { y: -6, rotate: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  />
                  <motion.span
                    className="absolute left-[3px] top-[11px] h-0.5 w-[18px] rounded-full bg-current"
                    initial={false}
                    animate={isMenuOpen ? { opacity: 0, scaleX: 0.2 } : { opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                  <motion.span
                    className="absolute left-[3px] top-[11px] h-0.5 w-[18px] rounded-full bg-current"
                    initial={false}
                    animate={isMenuOpen ? { y: 0, rotate: -45 } : { y: 6, rotate: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Buscador (mobile) */}
        <div className="container mx-auto px-4 pb-3 lg:hidden">
          <Suspense fallback={<SearchBox compact />}>
            <SearchBoxFromUrl compact />
          </Suspense>
        </div>

        {/* Fila de navegación (desktop) */}
        <div ref={megaRef} className="relative hidden border-t border-brand-border-light lg:block">
          <div className="container mx-auto flex h-[50px] items-center gap-7 px-8">
            <button
              onClick={() => setIsMegaOpen((v) => !v)}
              aria-expanded={isMegaOpen}
              className={`flex h-9 items-center gap-2 rounded-[9px] px-3.5 text-[13.5px] font-bold transition-colors ${
                isMegaOpen ? "bg-sky-reflection-600 text-white" : "bg-sky-reflection-50 text-sky-reflection-600 hover:bg-sky-reflection-100"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              Categorías
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isMegaOpen ? "rotate-180" : ""}`} />
            </button>

            {/* Hover: subrayado que crece. Activo: subrayado que se desliza al
                tab nuevo al navegar (layoutId compartido). */}
            <nav className="flex flex-1 items-center gap-7">
              {navItems.map((item) => {
                const isActive = item.match(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`group relative py-1.5 text-sm font-bold transition-colors duration-200 ${
                      isActive ? "text-sky-reflection-600" : "text-brand-text-primary hover:text-sky-reflection-600"
                    }`}
                  >
                    {item.label}
                    {!isActive && (
                      <span
                        aria-hidden
                        className="absolute inset-x-0 -bottom-[9px] h-[3px] origin-left scale-x-0 rounded-full bg-sky-reflection-600/50 transition-transform duration-300 ease-out group-hover:scale-x-100"
                      />
                    )}
                    {isActive && (
                      <motion.span
                        aria-hidden
                        layoutId="nav-active-underline"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-x-0 -bottom-[9px] h-[3px] rounded-full bg-sky-reflection-600"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <a href={`tel:${PHONE}`} className="flex items-center gap-2 text-sm font-bold text-brand-text-primary hover:text-sky-reflection-600">
              <Phone className="h-4 w-4 text-sky-reflection-600" />
              <span>
                <span className="block text-[10.5px] font-medium leading-none text-brand-text-tertiary">Atención</span>
                {PHONE_DISPLAY}
              </span>
            </a>
          </div>

          <AnimatePresence>
            {isMegaOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-x-0 top-full border-t border-brand-border-light bg-white shadow-[0_30px_50px_-30px_rgba(11,31,51,0.35)]"
              >
                <div className="container mx-auto px-8 py-6">
                  <CategoryList onNavigate={() => setIsMegaOpen(false)} variant="mega" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Menú mobile: panel fijo debajo del header + fondo desenfocado */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                key="menu-scrim"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={() => setIsMenuOpen(false)}
                style={{ top: menuTop }}
                className="fixed inset-x-0 bottom-0 -z-10 bg-charcoal-blue/30 backdrop-blur-[6px] lg:hidden"
                aria-hidden
              />
              <motion.nav
                key="menu-panel"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: EASE }}
                style={{ top: menuTop, maxHeight: `calc(100dvh - ${menuTop}px)` }}
                className="fixed inset-x-0 overflow-y-auto overscroll-contain rounded-b-3xl border-t border-brand-border bg-white shadow-[0_24px_40px_-20px_rgba(11,31,51,0.35)] lg:hidden"
                aria-label="Menú"
              >
                <div className="px-4 pb-5 pt-3">
                  {navItems.map((item) => {
                    const isActive = item.match(pathname);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMenuOpen(false)}
                        className={`block rounded-lg px-3 py-3 text-base font-bold transition-colors ${
                          isActive ? "bg-sky-reflection-50 text-sky-reflection-600" : "text-brand-text-primary hover:bg-brand-bg-secondary"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <MobileCategories onNavigate={() => setIsMenuOpen(false)} />
                  <div className="mt-3 grid gap-2 border-t border-brand-border pt-4">
                    <Link
                      href="/contacto"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex h-12 items-center justify-center rounded-xl bg-sky-reflection-600 text-[15px] font-bold text-white"
                    >
                      Pedir presupuesto
                    </Link>
                    <a
                      href={`tel:${PHONE}`}
                      className="flex h-11 items-center justify-center gap-2 text-[15px] font-semibold text-brand-text-secondary"
                    >
                      <Phone className="h-4 w-4" /> {PHONE_DISPLAY}
                    </a>
                  </div>
                </div>
              </motion.nav>
            </>
          )}
        </AnimatePresence>

        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      </header>
    </MotionConfig>
  );
}

const announcements = [
  { icon: Truck, text: "Envíos a todo el país" },
  { icon: Landmark, text: "Presupuestos para instituciones" },
  { icon: Factory, text: `Fabricación propia · +${YEARS_EXPERIENCE} años` },
];

/**
 * Barra de anuncios (no es sticky). Desktop: los tres mensajes en fila.
 * Mobile: un mensaje por vez que rota, así nunca desborda el ancho.
 */
function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % announcements.length), 3500);
    return () => clearInterval(t);
  }, []);
  const current = announcements[index];
  const Icon = current.icon;

  return (
    <div className="overflow-hidden bg-charcoal-blue-950 text-[12px] text-sky-reflection-200 md:text-[12.5px]">
      {/* Desktop */}
      <div className="container mx-auto hidden h-[34px] items-center justify-center gap-10 px-8 md:flex">
        {announcements.map(({ icon: I, text }) => (
          <span key={text} className="flex items-center gap-1.5">
            <I className="h-3.5 w-3.5" /> {text}
          </span>
        ))}
      </div>
      {/* Mobile: carrusel */}
      <div className="relative h-[34px] md:hidden" aria-live="off">
        <AnimatePresence initial={false}>
          <motion.span
            key={current.text}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="absolute inset-0 flex items-center justify-center gap-1.5 whitespace-nowrap px-4"
          >
            <Icon className="h-3.5 w-3.5 flex-shrink-0" /> {current.text}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Categorías del menú mobile: plegadas, se abren con el chevron. */
function MobileCategories({ onNavigate }: { onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-1 border-t border-brand-border pt-1">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-base font-bold text-brand-text-primary hover:bg-brand-bg-secondary"
      >
        Categorías
        <ChevronDown className={`h-5 w-5 text-brand-text-tertiary transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-1 pl-2">
              <CategoryList onNavigate={onNavigate} variant="list" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Buscador del header: lleva a /tienda?q=… */
function SearchBox({ compact = false, initial = "" }: { compact?: boolean; initial?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  useEffect(() => setValue(initial), [initial]);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        router.push(q ? `/tienda?q=${encodeURIComponent(q)}` : "/tienda");
      }}
      className={`flex items-center gap-2.5 rounded-xl border-[1.5px] border-transparent bg-brand-bg-secondary pl-3.5 pr-1.5 text-brand-text-tertiary transition-colors focus-within:border-sky-reflection-600 focus-within:bg-white ${
        compact ? "h-11" : "h-12"
      }`}
    >
      <Search className="h-[18px] w-[18px] flex-shrink-0" />
      <input
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={compact ? "Buscá en la tienda…" : "Buscá banderas, escarapelas, astas…"}
        aria-label="Buscar productos"
        className="min-w-0 flex-1 bg-transparent text-[14.5px] font-medium text-brand-text-primary outline-none placeholder:text-brand-text-tertiary"
      />
      {!compact && (
        <button type="submit" className="h-9 rounded-[9px] bg-sky-reflection-600 px-4 text-[13px] font-bold text-white transition-colors hover:bg-sky-reflection-700">
          Buscar
        </button>
      )}
    </form>
  );
}

/** Sincroniza el buscador con ?q= cuando se está en /tienda. */
function SearchBoxFromUrl({ compact = false }: { compact?: boolean }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const q = pathname.startsWith("/tienda") ? params.get("q") ?? "" : "";
  return <SearchBox compact={compact} initial={q} />;
}

/**
 * Categorías de Firestore (con productos online). Se monta sólo al abrir el
 * menú, así las páginas que no lo usan no cargan productos.
 */
function CategoryList({ onNavigate, variant }: { onNavigate: () => void; variant: "mega" | "list" }) {
  const { categories, loading } = useShopCategories();

  if (variant === "mega") {
    return (
      <div className="grid grid-cols-3 gap-2">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3.5 p-2.5">
                <div className="h-14 w-14 animate-pulse rounded-xl bg-brand-bg-tertiary" />
                <div className="h-4 w-32 animate-pulse rounded bg-brand-bg-tertiary" />
              </div>
            ))
          : categories.map((c) => (
              <Link
                key={c.id}
                href={`/tienda?categoria=${c.slug}`}
                onClick={onNavigate}
                className="flex items-center gap-3.5 rounded-xl p-2.5 transition-colors hover:bg-brand-bg-secondary"
              >
                <CategoryThumb cover={c.cover} className="h-14 w-14 rounded-xl" />
                <span>
                  <b className="block font-display text-[15px] font-extrabold text-brand-text-primary">{c.name}</b>
                  <span className="text-[12.5px] text-brand-text-secondary">
                    {c.count} {c.count === 1 ? "producto" : "productos"}
                  </span>
                </span>
              </Link>
            ))}
        {!loading && (
          <Link
            href="/tienda"
            onClick={onNavigate}
            className="flex items-center gap-3.5 rounded-xl p-2.5 text-sky-reflection-600 transition-colors hover:bg-brand-bg-secondary"
          >
            <span className="grid h-14 w-14 place-items-center rounded-xl bg-sky-reflection-50">
              <ArrowRight className="h-5 w-5" />
            </span>
            <b className="font-display text-[15px] font-extrabold">Ver toda la tienda</b>
          </Link>
        )}
      </div>
    );
  }

  return (
    <div>
      {loading
        ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-2">
              <div className="h-10 w-10 animate-pulse rounded-lg bg-brand-bg-tertiary" />
              <div className="h-4 w-28 animate-pulse rounded bg-brand-bg-tertiary" />
            </div>
          ))
        : categories.map((c) => (
            <Link
              key={c.id}
              href={`/tienda?categoria=${c.slug}`}
              onClick={onNavigate}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-semibold text-brand-text-primary transition-colors hover:bg-brand-bg-secondary"
            >
              <CategoryThumb cover={c.cover} className="h-10 w-10 rounded-lg" />
              <span className="flex-1">{c.name}</span>
              <span className="text-xs text-brand-text-tertiary">{c.count}</span>
            </Link>
          ))}
    </div>
  );
}
