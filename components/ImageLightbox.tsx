"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface ImageLightboxProps {
  images: string[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
}

export default function ImageLightbox({
  images,
  initialIndex,
  isOpen,
  onClose,
  productName = "Producto",
}: ImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  // Sincronizar currentIndex con initialIndex cuando cambie
  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  // Navegación con teclado
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        handlePrevious();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  // Bloquear el scroll de la página mientras está abierto. Se bloquea <html>
  // (no <body>): ver la nota en app/globals.css.
  useEffect(() => {
    if (!isOpen) return;
    const html = document.documentElement;
    const prev = html.style.overflowY;
    html.style.overflowY = "hidden";
    return () => {
      html.style.overflowY = prev;
    };
  }, [isOpen]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  if (!isOpen) return null;

  const navBtn =
    "grid h-11 w-11 place-items-center rounded-full bg-white text-sky-reflection-600 shadow-[0_8px_24px_-10px_rgba(11,31,51,0.45)] ring-1 ring-sky-reflection-100 transition-all hover:scale-105 hover:bg-sky-reflection-50";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${productName}: imagen ampliada`}
          // Fondo claro y desenfocado: se ve la página detrás, borrosa.
          className="fixed inset-0 z-[120] bg-sky-reflection-50/70 backdrop-blur-xl"
          onClick={onClose}
        >
          {/* Encabezado: título + contador + cerrar */}
          <div
            className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-4 md:px-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-baseline gap-3">
              <h3 className="font-display text-lg font-extrabold text-brand-text-primary md:text-xl">{productName}</h3>
              {images.length > 1 && (
                <span className="text-sm font-semibold text-brand-text-secondary">
                  {currentIndex + 1} / {images.length}
                </span>
              )}
            </div>
            <button onClick={onClose} className={navBtn} aria-label="Cerrar">
              <X className="h-5 w-5 text-brand-text-primary" />
            </button>
          </div>

          {/* Imagen (clic afuera de la imagen cierra) */}
          <div className="flex h-full w-full items-center justify-center px-4 pb-24 pt-20 md:px-24 md:pb-20">
            <motion.img
              key={currentIndex}
              src={images[currentIndex]}
              alt={`${productName} ${currentIndex + 1}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-full max-w-full rounded-xl bg-white object-contain shadow-[0_30px_70px_-25px_rgba(11,31,51,0.45)] ring-1 ring-sky-reflection-100 md:max-w-5xl"
            />
          </div>

          {images.length > 1 && (
            <>
              {/* Desktop: flechas a los costados de la pantalla, fuera de la imagen */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevious();
                }}
                className={`${navBtn} absolute left-6 top-1/2 hidden -translate-y-1/2 md:grid`}
                aria-label="Imagen anterior"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className={`${navBtn} absolute right-6 top-1/2 hidden -translate-y-1/2 md:grid`}
                aria-label="Imagen siguiente"
              >
                <ChevronRight className="h-6 w-6" />
              </button>

              {/* Abajo: puntitos (y en mobile, flechas a los costados) */}
              <div
                className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-4 md:bottom-10"
                onClick={(e) => e.stopPropagation()}
              >
                <button onClick={handlePrevious} className={`${navBtn} md:hidden`} aria-label="Imagen anterior">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-2">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentIndex(index)}
                      className={`h-2 rounded-full transition-all ${
                        index === currentIndex ? "w-8 bg-sky-reflection-600" : "w-2 bg-charcoal-blue-300 hover:bg-charcoal-blue-400"
                      }`}
                      aria-label={`Ir a imagen ${index + 1}`}
                      aria-current={index === currentIndex}
                    />
                  ))}
                </div>
                <button onClick={handleNext} className={`${navBtn} md:hidden`} aria-label="Imagen siguiente">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </>
          )}

          {/* Ayuda (desktop) */}
          <p className="pointer-events-none absolute inset-x-0 bottom-3 hidden text-center text-[12.5px] text-brand-text-tertiary md:block">
            {images.length > 1 && <span>Usá las flechas ← → del teclado para navegar · </span>}
            <span>Presioná ESC para cerrar</span>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
