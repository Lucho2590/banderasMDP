"use client";

import { useMemo } from "react";
import { TProduct } from "@/types/product";
import { slugify } from "@/lib/slugify";
import { useCategories, useProducts, type Category } from "@/lib/useFirestore";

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
 * Qué categorías se muestran y cuáles son "a pedido" se configura desde el
 * admin, en cada documento de `categories` de Firestore:
 *
 *   - `visibleEnWeb: true`  → se muestra en la web (home, menú y filtros).
 *   - `aPedido: true`       → sus productos se fabrican a pedido: nunca cuentan
 *                             como "sin stock", llevan la etiqueta "A pedido" y
 *                             el filtro "Solo con stock" no los oculta.
 *   - `orden: <número>`     → orden en la web (menor primero). Opcional.
 *   - `imageUrl: <url>`     → imagen de portada de la categoría. Opcional: si
 *                             no tiene, se usa la foto de uno de sus productos.
 *
 * RESPALDO: mientras una categoría no tenga el campo cargado (ni true ni false),
 * se usan estas listas, que reflejan la configuración anterior. Una vez que
 * todas las categorías tengan los campos en el admin, se pueden vaciar.
 */
export const FALLBACK_VISIBLE_CATEGORIES = ["Argentinas", "Bonaerenses", "Banderas Varias", "Varios", "Fútbol", "Personalizadas"];
export const FALLBACK_MADE_TO_ORDER_CATEGORIES = ["Personalizadas"];

const fallbackVisible = FALLBACK_VISIBLE_CATEGORIES.map((n) => slugify(n));
const fallbackMadeToOrder = FALLBACK_MADE_TO_ORDER_CATEGORIES.map((n) => slugify(n));

function isVisibleInWeb(c: Category): boolean {
  return typeof c.visibleEnWeb === "boolean" ? c.visibleEnWeb : fallbackVisible.includes(slugify(c.name));
}

function isMadeToOrderCategory(c: Category): boolean {
  return typeof c.aPedido === "boolean" ? c.aPedido : fallbackMadeToOrder.includes(slugify(c.name));
}

function madeToOrderIdsOf(categories: Category[]): Set<string> {
  return new Set(categories.filter(isMadeToOrderCategory).map((c) => c.id));
}

/** IDs de Firestore de las categorías "a pedido". */
export function useMadeToOrderIds(): Set<string> {
  const { categories } = useCategories();
  return useMemo(() => madeToOrderIdsOf(categories), [categories]);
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
 * Categorías visibles en la web con cantidad de productos online y una imagen
 * de portada. Se omiten las que no tienen productos con `ecommerce: true`.
 * Orden: `orden` del admin si lo tienen; si no, el de la lista de respaldo y
 * después alfabético.
 */
export function useShopCategories() {
  const { categories, loading: loadingCategories } = useCategories();
  const { products, loading: loadingProducts } = useProducts();

  const shopCategories = useMemo<ShopCategory[]>(() => {
    const rank = (c: Category) => {
      if (typeof c.orden === "number") return c.orden;
      const i = fallbackVisible.indexOf(slugify(c.name));
      return i === -1 ? 10_000 : 1_000 + i;
    };
    const visible = categories
      .filter(isVisibleInWeb)
      .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, "es"))
      .map((c) => {
        const inCategory = products.filter((p) => p.categories?.includes(c.id));
        // Fotos posibles para la portada (primera foto de cada producto, sin repetir).
        const candidates = [...new Set(inCategory.map((p) => p.imageUrls?.[0]).filter((u): u is string => !!u))];
        const own = c.imageUrl?.trim() || null;
        return { id: c.id, name: c.name, slug: categorySlug(c.name), count: inCategory.length, candidates, own };
      })
      .filter((c) => c.count > 0);

    // Portadas: 1) la imagen propia de la categoría (`imageUrl`, cargada en el
    // admin). 2) Si no tiene, la foto de uno de sus productos, sin repetir: un
    // mismo producto suele estar en varias categorías (ej. una bandera en
    // Automovilismo, Flameo y Poliamida). Se asignan primero las categorías con
    // menos fotos posibles y cada una toma una que no use otra; si no queda
    // ninguna libre, repite.
    const used = new Set<string>();
    const covers = new Map<string, string | null>();
    for (const c of visible) {
      if (c.own) {
        covers.set(c.id, c.own);
        used.add(c.own);
      }
    }
    [...visible]
      .filter((c) => !c.own)
      .sort((a, b) => a.candidates.length - b.candidates.length)
      .forEach((c) => {
        const free = c.candidates.find((u) => !used.has(u));
        const cover = free ?? c.candidates[0] ?? null;
        if (cover) used.add(cover);
        covers.set(c.id, cover);
      });

    return visible.map(({ candidates: _candidates, own: _own, ...c }) => ({ ...c, cover: covers.get(c.id) ?? null }));
  }, [categories, products]);

  const madeToOrderIds = useMemo(() => madeToOrderIdsOf(categories), [categories]);

  return {
    categories: shopCategories,
    products,
    madeToOrderIds,
    loading: loadingCategories || loadingProducts,
  };
}
