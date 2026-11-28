"use client";

import { Check, SlidersHorizontal, X } from "lucide-react";
import type { ShopCategory } from "@/lib/shop";
import { formatPrice } from "@/lib/shop";

export type PriceBounds = { min: number; max: number };

type Props = {
  categories: ShopCategory[];
  totalCount: number;
  activeSlug: string | null;
  onCategory: (slug: string | null) => void;
  bounds: PriceBounds;
  price: [number, number];
  onPrice: (value: [number, number]) => void;
  onlyInStock: boolean;
  onOnlyInStock: (value: boolean) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
  /** Si se pasa, muestra una X para cerrar (panel de filtros mobile). */
  onClose?: () => void;
};

/**
 * Filtros de la tienda. Se usa en la barra lateral (desktop) y en el panel de
 * filtros (mobile), con el mismo estado.
 */
export default function ShopFilters({
  categories,
  totalCount,
  activeSlug,
  onCategory,
  bounds,
  price,
  onPrice,
  onlyInStock,
  onOnlyInStock,
  onClear,
  hasActiveFilters,
  onClose,
}: Props) {
  const span = Math.max(1, bounds.max - bounds.min);
  const pct = (v: number) => ((v - bounds.min) / span) * 100;
  const step = span > 50_000 ? 1000 : 500;

  return (
    <div>
      <div className="flex items-center justify-between border-b border-brand-border pb-3">
        <b className="flex items-center gap-2 text-[15px] text-brand-text-primary">
          <SlidersHorizontal className="h-4 w-4" /> Filtros
        </b>
        <div className="flex items-center gap-3">
          <button
            onClick={onClear}
            disabled={!hasActiveFilters}
            className="text-[13px] font-semibold text-sky-reflection-600 disabled:text-brand-text-tertiary"
          >
            Limpiar
          </button>
          {onClose && (
            <button
              onClick={onClose}
              aria-label="Cerrar filtros"
              className="grid h-9 w-9 place-items-center rounded-xl bg-brand-bg-secondary text-brand-text-secondary"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Categoría */}
      <div role="group" className="border-b border-brand-border py-4">
        <h3 className="mb-2.5 font-display text-[13px] font-extrabold text-brand-text-primary">Categoría</h3>
        <CategoryOption label="Todas" count={totalCount} active={activeSlug === null} onClick={() => onCategory(null)} />
        {categories.map((c) => (
          <CategoryOption
            key={c.id}
            label={c.name}
            count={c.count}
            active={activeSlug === c.slug}
            onClick={() => onCategory(c.slug)}
          />
        ))}
      </div>

      {/* Precio */}
      {bounds.max > bounds.min && (
        <div role="group" className="border-b border-brand-border py-4">
          <h3 className="mb-3 font-display text-[13px] font-extrabold text-brand-text-primary">Precio</h3>
          <div className="relative mx-2 h-5">
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-brand-border" />
            <div
              className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-sky-reflection-600"
              style={{ left: `${pct(price[0])}%`, right: `${100 - pct(price[1])}%` }}
            />
            <input
              type="range"
              aria-label="Precio mínimo"
              min={bounds.min}
              max={bounds.max}
              step={step}
              value={price[0]}
              onChange={(e) => onPrice([Math.min(Number(e.target.value), price[1]), price[1]])}
              className="range-thumb absolute inset-0 w-full"
            />
            <input
              type="range"
              aria-label="Precio máximo"
              min={bounds.min}
              max={bounds.max}
              step={step}
              value={price[1]}
              onChange={(e) => onPrice([price[0], Math.max(Number(e.target.value), price[0])])}
              className="range-thumb absolute inset-0 w-full"
            />
          </div>
          <div className="mt-2 flex justify-between text-[12.5px] font-semibold text-brand-text-primary">
            <span>{formatPrice(price[0])}</span>
            <span>{formatPrice(price[1])}</span>
          </div>
        </div>
      )}

      {/* Disponibilidad */}
      <div role="group" className="pt-4">
        <h3 className="mb-2.5 font-display text-[13px] font-extrabold text-brand-text-primary">Disponibilidad</h3>
        <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-brand-text-primary">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => onOnlyInStock(e.target.checked)}
            className="peer sr-only"
          />
          <span className="grid h-[18px] w-[18px] place-items-center rounded-[5px] border-[1.5px] border-charcoal-blue-300 text-transparent transition-colors peer-checked:border-sky-reflection-600 peer-checked:bg-sky-reflection-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-sky-reflection-300">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
          Solo con stock
        </label>
      </div>
    </div>
  );
}

function CategoryOption({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-[7px] text-left text-sm transition-colors ${
        active ? "bg-sky-reflection-50 font-bold text-sky-reflection-600" : "text-brand-text-primary hover:bg-brand-bg-secondary"
      }`}
    >
      <span
        className={`grid h-4 w-4 place-items-center rounded-full border-[1.5px] ${
          active ? "border-sky-reflection-600" : "border-charcoal-blue-300"
        }`}
      >
        {active && <span className="h-2 w-2 rounded-full bg-sky-reflection-600" />}
      </span>
      <span className="flex-1">{label}</span>
      <span className="text-xs font-medium text-brand-text-tertiary">{count}</span>
    </button>
  );
}
