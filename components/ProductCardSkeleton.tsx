"use client";

interface ProductCardSkeletonProps {
  count?: number;
}

/** Placeholder con la misma forma que ProductCard. */
function SingleSkeleton() {
  return (
    <div className="flex animate-pulse flex-col overflow-hidden rounded-2xl border border-brand-border bg-white">
      <div className="aspect-square bg-brand-bg-tertiary" />
      <div className="p-3 md:p-4">
        <div className="h-2.5 w-16 rounded bg-brand-bg-secondary" />
        <div className="mt-2.5 h-3.5 w-11/12 rounded bg-brand-bg-tertiary" />
        <div className="mt-1.5 h-3.5 w-2/3 rounded bg-brand-bg-tertiary" />
        <div className="mt-6 flex items-end justify-between">
          <div className="h-5 w-20 rounded bg-brand-bg-tertiary" />
          <div className="h-9 w-9 rounded-xl bg-brand-bg-tertiary" />
        </div>
      </div>
    </div>
  );
}

export default function ProductCardSkeleton({ count = 8 }: ProductCardSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <SingleSkeleton key={index} />
      ))}
    </>
  );
}

