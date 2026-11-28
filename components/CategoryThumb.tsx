"use client";

import ProductImagePlaceholder from "./ProductImagePlaceholder";

/** Miniatura de categoría: primera foto de un producto de la categoría. */
export default function CategoryThumb({ cover, className = "" }: { cover: string | null; className?: string }) {
  return (
    <span className={`block flex-shrink-0 overflow-hidden bg-sky-reflection-50 ${className}`}>
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <ProductImagePlaceholder size="sm" />
      )}
    </span>
  );
}
