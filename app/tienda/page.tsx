"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpDown, ChevronRight, PackageSearch, SlidersHorizontal, X } from "lucide-react";
import ProductCard, { type ProductBadge } from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import ShopFilters, { type PriceBounds } from "@/components/tienda/ShopFilters";
import CategoryThumb from "@/components/CategoryThumb";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { trackSearch, trackSelectCategory } from "@/lib/analytics";
import { trackSearchQuery } from "@/lib/analyticsHelpers";
import { getProductPrice, isAvailable, isMadeToOrder, useShopCategories } from "@/lib/shop";

/** Orden: el valor es el que va en la URL (?orden=…). */
type SortOption = "relevancia" | "precio-asc" | "precio-desc" | "mas-vendidos" | "nuevos";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "relevancia", label: "Relevancia" },
  { value: "mas-vendidos", label: "Más vendidos" },
  { value: "nuevos", label: "Más nuevos" },
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "precio-desc", label: "Precio: mayor a menor" },
];
const isSort = (v: string | null): v is SortOption => sortOptions.some((o) => o.value === v);

const PAGE_SIZE = 12;
/** Cuántos productos llevan la etiqueta "Más vendido". */
const TOP_SELLERS = 3;

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export default function TiendaPage() {
  // useSearchParams necesita un Suspense para que la página se pueda prerenderizar.
  return (
    <Suspense fallback={<TiendaSkeleton />}>
      <Tienda />
    </Suspense>
  );
}

function Tienda() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { categories, products, madeToOrderIds, loading } = useShopCategories();

  // ---- Estado que vive en la URL (compartible) ----
  const categoryParam = params.get("categoria");
  const searchTerm = params.get("q")?.trim() ?? "";
  const sortParam = params.get("orden");
  const sortBy: SortOption = isSort(sortParam) ? sortParam : "relevancia";
  const activeCategory = categories.find((c) => c.slug === categoryParam) ?? null;

  const setParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // ---- Estado local (filtros finos) ----
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [price, setPrice] = useState<[number, number] | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Productos de la categoría y búsqueda activas (antes de precio y stock).
  const baseProducts = useMemo(() => {
    let list = products;
    if (activeCategory) list = list.filter((p) => p.categories?.includes(activeCategory.id));
    if (searchTerm) {
      const q = normalize(searchTerm);
      list = list.filter((p) => normalize(`${p.name} ${p.description ?? ""}`).includes(q));
    }
    return list;
  }, [products, activeCategory, searchTerm]);

  const bounds = useMemo<PriceBounds>(() => {
    const prices = baseProducts.map(getProductPrice).filter((n) => n > 0);
    if (!prices.length) return { min: 0, max: 0 };
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }, [baseProducts]);

  // Al cambiar de categoría o búsqueda, el rango de precio y la paginación vuelven a cero.
  useEffect(() => {
    setPrice(null);
    setVisible(PAGE_SIZE);
  }, [categoryParam, searchTerm]);

  const priceRange: [number, number] = price ?? [bounds.min, bounds.max];

  const filtered = useMemo(() => {
    let list = baseProducts;
    if (price) list = list.filter((p) => {
      const v = getProductPrice(p);
      return v >= price[0] && v <= price[1];
    });
    if (onlyInStock) list = list.filter((p) => isAvailable(p, madeToOrderIds));

    const sorted = [...list];
    switch (sortBy) {
      case "relevancia":
        // Primero lo que se puede comprar y se ve bien: con foto y con stock
        // (o a pedido).
        // `sort` es estable, así que dentro de cada grupo se mantiene el orden
        // de Firestore (más nuevos primero).
        sorted.sort(
          (a, b) =>
            Number(!!b.imageUrls?.[0]) - Number(!!a.imageUrls?.[0]) ||
            Number(isAvailable(b, madeToOrderIds)) - Number(isAvailable(a, madeToOrderIds))
        );
        break;
      case "precio-asc":
        sorted.sort((a, b) => getProductPrice(a) - getProductPrice(b));
        break;
      case "precio-desc":
        sorted.sort((a, b) => getProductPrice(b) - getProductPrice(a));
        break;
      case "mas-vendidos":
        sorted.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
        break;
      case "nuevos":
        sorted.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
        break;
    }
    return sorted;
  }, [baseProducts, price, onlyInStock, sortBy, madeToOrderIds]);

  // "Más vendido": los N con más ventas de toda la tienda.
  const topSellerIds = useMemo(
    () =>
      new Set(
        [...products]
          .filter((p) => (p.salesCount || 0) > 0)
          .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
          .slice(0, TOP_SELLERS)
          .map((p) => p.id)
      ),
    [products]
  );
  const categoryNameById = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const hasFineFilters = onlyInStock || price !== null;
  const hasActiveFilters = hasFineFilters || !!activeCategory || !!searchTerm;
  const clearAll = () => {
    setOnlyInStock(false);
    setPrice(null);
    setParam({ categoria: null, q: null });
  };

  // ---- Analytics ----
  useEffect(() => {
    if (!searchTerm || loading) return;
    const t = setTimeout(() => {
      trackSearch(searchTerm, filtered.length);
      trackSearchQuery(searchTerm, filtered.length, "tienda");
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, loading]);

  useEffect(() => {
    if (activeCategory) trackSelectCategory(activeCategory.name, activeCategory.id);
  }, [activeCategory]);

  // Bloquear scroll con el panel de filtros (mobile) abierto.
  useEffect(() => {
    if (!filtersOpen) return;
    // Se bloquea <html> (no <body>): ver la nota en app/globals.css.
    const html = document.documentElement;
    const prev = html.style.overflowY;
    html.style.overflowY = "hidden";
    return () => {
      html.style.overflowY = prev;
    };
  }, [filtersOpen]);

  if (loading) return <TiendaSkeleton />;

  const title = searchTerm ? `Resultados para “${searchTerm}”` : activeCategory?.name ?? "Tienda";
  const renderFilters = (onClose?: () => void) => (
    <ShopFilters
      onClose={onClose}
      categories={categories}
      totalCount={products.length}
      activeSlug={activeCategory?.slug ?? null}
      onCategory={(slug) => setParam({ categoria: slug })}
      bounds={bounds}
      price={priceRange}
      onPrice={setPrice}
      onlyInStock={onlyInStock}
      onOnlyInStock={setOnlyInStock}
      onClear={clearAll}
      hasActiveFilters={hasActiveFilters}
    />
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Cabecera */}
      <section className="border-b border-brand-border bg-gradient-to-b from-brand-bg-secondary to-white pt-6 lg:pt-7">
        <div className="container mx-auto px-4 lg:px-8">
          <nav aria-label="Ruta" className="flex flex-wrap items-center gap-1.5 text-[13px] text-brand-text-tertiary">
            <Link href="/" className="hover:text-sky-reflection-600">Inicio</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            {activeCategory || searchTerm ? (
              <>
                <Link href="/tienda" className="hover:text-sky-reflection-600">Tienda</Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-semibold text-brand-text-primary">{activeCategory?.name ?? "Búsqueda"}</span>
              </>
            ) : (
              <span className="font-semibold text-brand-text-primary">Tienda</span>
            )}
          </nav>

          <h1 className="mt-2.5 font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-brand-text-primary lg:text-[34px]">
            {title}
          </h1>
          <p className="mt-1 text-[15px] text-brand-text-secondary">
            {activeCategory
              ? `Productos de la línea ${activeCategory.name}. Envíos a todo el país.`
              : "Comprá online lo que tenemos en stock. Envíos a todo el país."}
          </p>

          {/* Chips de categoría */}
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-4 pt-5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
            <CategoryChip label="Todas" active={!activeCategory} onClick={() => setParam({ categoria: null })} />
            {categories.map((c) => (
              <CategoryChip
                key={c.id}
                label={c.name}
                cover={c.cover}
                active={activeCategory?.id === c.id}
                onClick={() => setParam({ categoria: c.slug })}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 pt-6 lg:pb-20 lg:pt-8">
        <div className="container mx-auto grid grid-cols-1 items-start gap-7 px-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-8">
          {/* Filtros (desktop) */}
          <aside className="sticky top-[150px] hidden rounded-2xl border border-brand-border bg-white p-[18px] lg:block">
            {renderFilters()}
          </aside>

          <div>
            {/* Barra de resultados */}
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-brand-text-primary">
                {filtered.length} {filtered.length === 1 ? "producto" : "productos"}
              </p>
              <div className="flex min-w-0 gap-2.5">
                <button
                  onClick={() => setFiltersOpen(true)}
                  className="flex h-[42px] flex-shrink-0 items-center gap-2 rounded-xl border-[1.5px] border-brand-border bg-white px-3.5 text-[13.5px] font-bold text-brand-text-primary lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filtros
                  {hasFineFilters && <span className="h-2 w-2 rounded-full bg-sky-reflection-600" />}
                </button>
                <DropdownSelect
                  aria-label="Ordenar por"
                  value={sortBy}
                  onValueChange={(v) => setParam({ orden: v === "relevancia" ? null : v })}
                  options={sortOptions}
                  icon={<ArrowUpDown className="h-4 w-4" />}
                  prefix="Ordenar:"
                  align="end"
                  className="h-[42px] min-w-0 flex-1 border-[1.5px] py-0 sm:w-[270px] sm:flex-none"
                />
              </div>
            </div>

            {/* Filtros activos */}
            {hasActiveFilters && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {activeCategory && <ActiveChip label={activeCategory.name} onRemove={() => setParam({ categoria: null })} />}
                {searchTerm && <ActiveChip label={`“${searchTerm}”`} onRemove={() => setParam({ q: null })} />}
                {price && <ActiveChip label="Rango de precio" onRemove={() => setPrice(null)} />}
                {onlyInStock && <ActiveChip label="Con stock" onRemove={() => setOnlyInStock(false)} />}
                <button onClick={clearAll} className="text-[13px] font-semibold text-brand-text-tertiary underline-offset-2 hover:text-brand-text-primary hover:underline">
                  Limpiar todo
                </button>
              </div>
            )}

            {filtered.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
                  {filtered.slice(0, visible).map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={index % PAGE_SIZE}
                      categoryName={product.categories?.map((id) => categoryNameById.get(id)).find(Boolean)}
                      badge={topSellerIds.has(product.id) ? ("Más vendido" satisfies ProductBadge) : undefined}
                      madeToOrder={isMadeToOrder(product, madeToOrderIds)}
                    />
                  ))}
                </div>
                <div className="mt-8 flex flex-col items-center gap-2 text-[13px] text-brand-text-secondary">
                  {visible < filtered.length && (
                    <button
                      onClick={() => setVisible((v) => v + PAGE_SIZE)}
                      className="h-12 rounded-xl border-[1.5px] border-brand-border bg-white px-6 text-sm font-bold text-brand-text-primary transition-colors hover:border-sky-reflection-600"
                    >
                      Ver más productos
                    </button>
                  )}
                  <span>
                    Mostrando {Math.min(visible, filtered.length)} de {filtered.length}
                  </span>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border-[1.5px] border-dashed border-brand-border px-6 py-14 text-center">
                <PackageSearch className="mx-auto h-10 w-10 text-brand-text-tertiary" />
                <h2 className="mt-4 font-display text-xl font-extrabold text-brand-text-primary">No encontramos productos</h2>
                <p className="mt-1.5 text-brand-text-secondary">Probá con otra búsqueda o sacá algún filtro.</p>
                <button
                  onClick={clearAll}
                  className="mt-6 h-11 rounded-xl bg-sky-reflection-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-reflection-700"
                >
                  Ver todos los productos
                </button>
              </div>
            )}

            {/* A medida */}
            <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-sun-400/60 bg-[#FFF8E1] p-5 sm:flex-row sm:items-center">
              <div className="flex-1">
                <b className="block font-display text-[17px] font-extrabold text-brand-text-primary">¿No encontrás lo que buscás?</b>
                <span className="text-sm text-brand-text-secondary">
                  Fabricamos a medida con tu escudo, logo o leyenda. Pedinos un presupuesto sin compromiso.
                </span>
              </div>
              <Link
                href="/contacto"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-reflection-600 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-reflection-700 sm:w-auto"
              >
                Pedir presupuesto <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Panel de filtros (mobile) */}
      <AnimatePresence>
        {filtersOpen && (
          <>
            <motion.div
              key="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFiltersOpen(false)}
              className="fixed inset-0 z-[100] bg-charcoal-blue/40 backdrop-blur-[2px] lg:hidden"
            />
            <motion.div
              key="sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Filtros"
              initial={{ y: "100%" }}
              animate={{ y: 0, transition: { duration: 0.4, ease: [0.32, 0.72, 0, 1] } }}
              exit={{ y: "100%", transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } }}
              className="fixed inset-x-0 bottom-0 z-[101] flex max-h-[85dvh] flex-col rounded-t-3xl bg-white lg:hidden"
            >
              <div className="flex justify-center pt-2.5">
                <span className="h-1 w-10 rounded-full bg-brand-border" />
              </div>
              <div className="overflow-y-auto overscroll-contain px-5 pb-4 pt-3">{renderFilters(() => setFiltersOpen(false))}</div>
              <div className="border-t border-brand-border p-4">
                <button
                  onClick={() => setFiltersOpen(false)}
                  className="h-12 w-full rounded-xl bg-sky-reflection-600 text-[15px] font-bold text-white"
                >
                  Ver {filtered.length} {filtered.length === 1 ? "producto" : "productos"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function CategoryChip({
  label,
  cover,
  active,
  onClick,
}: {
  label: string;
  cover?: string | null;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-[1.5px] text-[13.5px] font-bold transition-colors ${
        cover !== undefined ? "py-1 pl-1 pr-3.5" : "px-4 py-[7px]"
      } ${
        active
          ? "border-sky-reflection-600 bg-sky-reflection-600 text-white"
          : "border-brand-border bg-white text-brand-text-primary hover:border-sky-reflection-200"
      }`}
    >
      {cover !== undefined && <CategoryThumb cover={cover} className="h-7 w-7 rounded-full" />}
      {label}
    </button>
  );
}

function ActiveChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sky-reflection-50 py-1 pl-3 pr-1 text-[12.5px] font-semibold text-sky-reflection-600">
      {label}
      <button onClick={onRemove} aria-label={`Quitar ${label}`} className="grid h-5 w-5 place-items-center rounded-full hover:bg-sky-reflection-100">
        <X className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}

function TiendaSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <section className="border-b border-brand-border bg-brand-bg-secondary pb-5 pt-7">
        <div className="container mx-auto animate-pulse px-4 lg:px-8">
          <div className="h-3 w-28 rounded bg-brand-bg-tertiary" />
          <div className="mt-4 h-8 w-44 rounded-lg bg-brand-bg-tertiary" />
          <div className="mt-6 flex gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-9 w-28 rounded-full bg-brand-bg-tertiary" />
            ))}
          </div>
        </div>
      </section>
      <section className="container mx-auto grid grid-cols-1 gap-7 px-4 py-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-8">
        <div className="hidden h-[420px] animate-pulse rounded-2xl bg-brand-bg-secondary lg:block" />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
          <ProductCardSkeleton count={6} />
        </div>
      </section>
    </div>
  );
}
