import { Flag } from "lucide-react";

/** Placeholder para productos/categorías sin foto cargada en Firestore. */
export default function ProductImagePlaceholder({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span className="grid h-full w-full place-items-center bg-gradient-to-br from-sky-reflection-50 to-sky-reflection-100 text-sky-reflection-300">
      <Flag className={size === "sm" ? "h-1/2 max-h-6 w-1/2 max-w-6" : "h-10 w-10"} strokeWidth={1.6} />
    </span>
  );
}
