"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import CategoryThumb from "@/components/CategoryThumb";
import SectionHeading from "./SectionHeading";
import { isAvailable, isMadeToOrder, useShopCategories } from "@/lib/shop";

const FEATURED = 4;

/**
 * Categorías + destacados de la tienda (Firestore). Un solo listener de
 * productos alimenta las dos secciones.
 */
export default function ShopHighlights() {
  const { categories, products, madeToOrderIds, loading } = useShopCategories();

  // Destacados: primero los que tienen foto y stock, y entre ellos los más vendidos;
  // si no alcanzan, se completa con los más nuevos.
  const featured = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            Number(!!b.imageUrls?.[0]) - Number(!!a.imageUrls?.[0]) ||
            Number(isAvailable(b, madeToOrderIds)) - Number(isAvailable(a, madeToOrderIds)) ||
            (b.salesCount || 0) - (a.salesCount || 0) ||
            new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
        )
        .slice(0, FEATURED),
    [products, madeToOrderIds]
  );
  const categoryNameById = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  return (
    <>
      {/* Categorías */}
      <section className="pb-4 pt-14 lg:pt-16">
        <div className="container mx-auto px-4 lg:px-8">
          <SectionHeading eyebrow="Categorías" title="Encontrá lo que necesitás" />
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-7 lg:gap-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-[178px] animate-pulse rounded-2xl bg-brand-bg-secondary" />
                ))
              : (
                <>
                  {categories.map((c) => (
                    <Link
                      key={c.id}
                      href={`/tienda?categoria=${c.slug}`}
                      className="group flex flex-col rounded-2xl border border-brand-border bg-white p-2 transition-all hover:-translate-y-0.5 hover:border-sky-reflection-600 hover:shadow-[0_14px_30px_-22px_rgba(6,75,135,0.5)]"
                    >
                      <CategoryThumb cover={c.cover} className="aspect-[4/3] w-full rounded-xl" />
                      <span className="px-1.5 pb-1 pt-2.5">
                        <b className="block truncate font-display text-[15px] font-extrabold text-brand-text-primary">{c.name}</b>
                        <span className="text-[12.5px] text-brand-text-secondary">
                          {c.count} {c.count === 1 ? "producto" : "productos"}
                        </span>
                      </span>
                    </Link>
                  ))}
                  <Link
                    href="/tienda"
                    className="group col-span-2 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed sm:col-span-3 lg:col-span-1 border-sky-reflection-200 bg-sky-reflection-50 p-4 text-center text-sky-reflection-600 transition-colors hover:border-sky-reflection-600"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-white">
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <b className="font-display text-[15px] font-extrabold">Ver toda la tienda</b>
                    <span className="text-[12.5px] text-brand-text-secondary">{products.length} productos</span>
                  </Link>
                </>
              )}
          </div>
        </div>
      </section>

      {/* Destacados */}
      <section className="pb-4 pt-12 lg:pt-14">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <SectionHeading eyebrow="Destacados" title="Lo más pedido en la tienda" />
            <Link
              href="/tienda"
              className="group hidden items-center gap-1.5 text-sm font-bold text-sky-reflection-600 sm:flex"
            >
              Ver toda la tienda
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {loading ? (
              <ProductCardSkeleton count={FEATURED} />
            ) : (
              featured.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  index={i}
                  categoryName={p.categories?.map((id) => categoryNameById.get(id)).find(Boolean)}
                  badge={(p.salesCount || 0) > 0 ? "Más vendido" : undefined}
                  madeToOrder={isMadeToOrder(p, madeToOrderIds)}
                />
              ))
            )}
          </div>
          <div className="mt-7 flex justify-center">
            <Link
              href="/tienda"
              className="inline-flex h-12 items-center gap-2 rounded-xl border-[1.5px] border-brand-border bg-white px-6 text-sm font-bold text-brand-text-primary transition-colors hover:border-sky-reflection-600"
            >
              {loading ? "Ver todos los productos" : `Ver los ${products.length} productos`}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
