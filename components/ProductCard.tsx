"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Package, Plus, Scissors, ShoppingCart } from "lucide-react";
import { TProduct } from "@/types/product";
import { useCart } from "@/context/CartContext";
import { generateProductSlug } from "@/lib/slugify";
import { formatPrice, getProductPrice, getTotalStock, isNewProduct } from "@/lib/shop";
import ProductImagePlaceholder from "./ProductImagePlaceholder";

export type ProductBadge = "Más vendido" | "Nuevo";

interface ProductCardProps {
  product: TProduct;
  index?: number;
  /** Nombre de la categoría a mostrar arriba del título. */
  categoryName?: string;
  /** Etiqueta extra (ej. "Más vendido"). "Nuevo" y "Sin stock" se calculan solos. */
  badge?: ProductBadge;
  /** Se fabrica a pedido: nunca está "sin stock" y lleva la etiqueta "A pedido". */
  madeToOrder?: boolean;
}

/**
 * Card de producto de la tienda. Todas miden lo mismo: la card ocupa el alto
 * de la celda y cada bloque reserva su alto (categoría, nombre en 2 renglones,
 * renglón "Desde"), así el precio y el botón quedan alineados en la fila.
 */
export default function ProductCard({ product, index = 0, categoryName, badge, madeToOrder = false }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const { addToCart } = useCart();

  const slug = product.slug || generateProductSlug(product.name, product.id);
  const href = `/tienda/${slug}`;
  const hasMultipleVariants = product.hasVariants && product.variants.length > 1;
  const price = getProductPrice(product);
  const isOutOfStock = !madeToOrder && getTotalStock(product) === 0;
  const isNew = isNewProduct(product.createdAt);
  const mainImage = product.imageUrls?.[0];
  const secondaryImage = product.imageUrls?.[1];

  const tag: { label: string; className: string; icon?: React.ReactNode } | null = isOutOfStock
    ? { label: "Sin stock", className: "bg-charcoal-blue-600 text-white", icon: <Package className="h-3 w-3" /> }
    : madeToOrder
      ? { label: "A pedido", className: "bg-sun text-charcoal-blue-900", icon: <Scissors className="h-3 w-3" /> }
      : isNew
      ? { label: "Nuevo", className: "bg-whatsapp text-white" }
      : badge
        ? { label: badge, className: "bg-white text-brand-text-primary" }
        : null;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasMultipleVariants || isOutOfStock) return;
    const variant = product.hasVariants && product.variants.length === 1 ? product.variants[0] : undefined;
    addToCart(product, 1, variant);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1800);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.03 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white transition-shadow duration-300 hover:shadow-[0_20px_40px_-24px_rgba(11,31,51,0.35)]"
    >
      {/* Imagen */}
      <div className="relative">
        <Link href={href} className="block aspect-square overflow-hidden bg-sky-reflection-50" aria-label={product.name}>
          {mainImage ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mainImage}
                alt={product.name}
                loading="lazy"
                className={`h-full w-full object-cover transition-all duration-500 ${
                  secondaryImage && isHovered ? "opacity-0" : "opacity-100 group-hover:scale-105"
                }`}
              />
              {secondaryImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={secondaryImage}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                    isHovered ? "opacity-100" : "opacity-0"
                  }`}
                />
              )}
            </>
          ) : (
            <ProductImagePlaceholder />
          )}
        </Link>

        {tag && (
          <span
            className={`pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-[0_4px_10px_-4px_rgba(0,0,0,0.25)] md:left-3 md:top-3 ${tag.className}`}
          >
            {tag.icon}
            {tag.label}
          </span>
        )}

        {/* Agregar rápido (desktop, al pasar el mouse) */}
        {!isOutOfStock && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-2 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 md:block">
            {hasMultipleVariants ? (
              <Link
                href={href}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-charcoal-blue-900/90 text-[13px] font-bold text-white backdrop-blur-sm"
              >
                Elegir medida
              </Link>
            ) : (
              <button
                onClick={handleAdd}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-charcoal-blue-900/90 text-[13px] font-bold text-white backdrop-blur-sm"
              >
                {addedToCart ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {addedToCart ? "Agregado" : "Agregar rápido"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-3 pb-3.5 md:p-4">
        <span className="min-h-[1.25em] truncate text-[10.5px] font-bold uppercase tracking-[0.07em] text-brand-text-tertiary md:text-[11px]">
          {categoryName ?? " "}
        </span>
        <h3 className="mb-2.5 mt-1 line-clamp-2 min-h-[2.6em] font-display text-[13px] font-extrabold leading-[1.3] tracking-[-0.01em] text-brand-text-primary md:text-[14.5px]">
          <Link href={href} className="transition-colors hover:text-sky-reflection-600">
            {product.name}
          </Link>
        </h3>

        <div className="mt-auto pr-11">
          <p className={`text-[11px] text-brand-text-tertiary ${hasMultipleVariants ? "" : "invisible"}`} aria-hidden={!hasMultipleVariants}>
            Desde
          </p>
          <p className="font-display text-base font-extrabold tracking-[-0.02em] text-sky-reflection-600 md:text-[19px]">
            {formatPrice(price)}
          </p>
        </div>

        {/* Botón carrito */}
        {isOutOfStock ? (
          <span
            title="Sin stock"
            className="absolute bottom-3 right-3 grid h-9 w-9 cursor-not-allowed place-items-center rounded-xl bg-brand-border text-brand-text-tertiary md:h-[38px] md:w-[38px]"
          >
            <ShoppingCart className="h-4 w-4" />
          </span>
        ) : hasMultipleVariants ? (
          <Link
            href={href}
            title="Elegir medida y agregar"
            aria-label={`Elegir medida de ${product.name}`}
            className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-xl bg-sky-reflection-600 text-white transition-colors hover:bg-sky-reflection-700 md:h-[38px] md:w-[38px]"
          >
            <ShoppingCart className="h-4 w-4" />
          </Link>
        ) : (
          <button
            onClick={handleAdd}
            title={addedToCart ? "Agregado al carrito" : "Agregar al carrito"}
            aria-label={`Agregar ${product.name} al carrito`}
            className={`absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-xl text-white transition-colors md:h-[38px] md:w-[38px] ${
              addedToCart ? "bg-whatsapp" : "bg-sky-reflection-600 hover:bg-sky-reflection-700"
            }`}
          >
            {addedToCart ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
          </button>
        )}
      </div>
    </motion.article>
  );
}
