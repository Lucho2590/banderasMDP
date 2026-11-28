"use client";

import { useMemo } from "react";
import { TProduct } from "@/types/product";
import { slugify } from "@/lib/slugify";
import { useCategories, useProducts } from "@/lib/useFirestore";

/**
 * Helpers compartidos de la tienda (home, /tienda, header, footer).
 * La única fuente de productos y categorías es Firestore.
 */

/** Precio a mostrar: el de la primera variante si tiene, si no el precio base. */
export function getProductPrice(product: TProduct): number {
  if (product.hasVariants && product.variants.length > 0) {
    const price = product.variants[0].price;
    return typeof price === "number" ? price : parseFloat(price) || 0;
  }
  return typeof product.price === "number" ? product.price : parseFloat(product.price as string) || 0;
}

/** Stock total, sumando variantes si las tiene. */
export function getTotalStock(product: TProduct): number {
  if (product.hasVariants && product.variants.length > 0) {
    return product.variants.reduce((total, variant) => {
      const s = typeof variant.stock === "number" ? variant.stock : parseInt(variant.stock as string) || 0;
      return total + s;
    }, 0);
  }
  return typeof product.stock === "number" ? product.stock : parseInt(product.stock as string) || 0;
}

/** Producto creado en los últimos 7 días. */
export function isNewProduct(createdAt?: Date): boolean {
  if (!createdAt) return false;
  const created = createdAt instanceof Date ? createdAt : new Date(createdAt);
  return (Date.now() - created.getTime()) / 86_400_000 <= 7;
}

export function formatPrice(value: number): string {
  return `$${value.toLocaleString("es-AR")}`;
}

/**
 * Categorías de Firestore que se muestran en la web (home, menú, filtros), en
 * este orden. En Firestore hay más (materiales, terminaciones, etc.) que se
 * usan para organizar el admin pero no se muestran. Para mostrar otra, agregar
 * su nombre acá tal cual está en Firestore (no distingue mayúsculas).
 */
export const VISIBLE_CATEGORIES = ["Argentinas", "Bonaerenses", "Banderas Varias", "Varios", "Fútbol", "Personalizadas"];

/**
 * Categorías cuyos productos se fabrican A PEDIDO: nunca cuentan como "sin
 * stock" (se pueden agregar al carrito y el filtro "Solo con stock" no los
 * oculta) y llevan la etiqueta "A pedido".
 */
export const MADE_TO_ORDER_CATEGORIES = ["Personalizadas"];

/** IDs de Firestore de las categorías "a pedido". */
export function useMadeToOrderIds(): Set<string> {
  const { categories } = useCategories();
  return useMemo(() => {
    const slugs = MADE_TO_ORDER_CATEGORIES.map(categorySlug);
    return new Set(categories.filter((c) => slugs.includes(categorySlug(c.name))).map((c) => c.id));
  }, [categories]);
}

export function isMadeToOrder(product: TProduct, madeToOrderIds: Set<string>): boolean {
  return !!product.categories?.some((id) => madeToOrderIds.has(id));
}

/** Se puede comprar: tiene stock o se fabrica a pedido. */
export function isAvailable(product: TProduct, madeToOrderIds: Set<string>): boolean {
  return isMadeToOrder(product, madeToOrderIds) || getTotalStock(product) > 0;
}

/** Slug de categoría para la URL de la tienda: /tienda?categoria=<slug>. */
export const categorySlug = (name: string) => slugify(name);

export type ShopCategory = {
  id: string;
  name: string;
  slug: string;
  count: number;
  /** Primera imagen de un producto de la categoría (para miniaturas). */
  cover: string | null;
};

/**
 * Categorías visibles (`VISIBLE_CATEGORIES`) con cantidad de productos online y
 * una imagen de portada. Se omiten las que no tienen productos con `ecommerce: true`.
 */
export function useShopCategories() {
  const { categories, loading: loadingCategories } = useCategories();
  const { products, loading: loadingProducts } = useProducts();

  const shopCategories = useMemo<ShopCategory[]>(() => {
    const order = VISIBLE_CATEGORIES.map(categorySlug);
    return categories
      .filter((c) => order.includes(categorySlug(c.name)))
      .map((c) => {
        const inCategory = products.filter((p) => p.categories?.includes(c.id));
        const withImage = inCategory.find((p) => p.imageUrls?.length);
        return {
          id: c.id,
          name: c.name,
          slug: categorySlug(c.name),
          count: inCategory.length,
          cover: withImage?.imageUrls[0] ?? null,
        };
      })
      .filter((c) => c.count > 0)
      .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
  }, [categories, products]);

  const madeToOrderIds = useMemo(() => {
    const slugs = MADE_TO_ORDER_CATEGORIES.map(categorySlug);
    return new Set(categories.filter((c) => slugs.includes(categorySlug(c.name))).map((c) => c.id));
  }, [categories]);

  return {
    categories: shopCategories,
    products,
    madeToOrderIds,
    loading: loadingCategories || loadingProducts,
  };
}
