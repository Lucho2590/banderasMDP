"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { createPortal } from "react-dom";
import ImageLightbox from "@/components/ImageLightbox";

type Slide = {
  src: string;
  alt: string;
  caption: string;
  /** Las fotos llenan el recuadro; las infografías se muestran enteras. */
  fit: "cover" | "contain";
};

/**
 * NOTA: la primera es una foto de producto de baja resolución (400px).
 * Reemplazar por una foto del taller en alta cuando esté disponible.
 */
const slides: Slide[] = [
  {
    src: "/productos/ceremonia/argentina-bonaerense.jpg",
    alt: "Bandera de ceremonia con sol bordado, confeccionada en el taller de Banderas MDP",
    caption: "Sol bordado a mano",
    fit: "cover",
  },
  {
    src: "/nosotros/bandera-argentina-de-ceremonia.png",
    alt: "Infografía: partes de la bandera argentina de ceremonia (moharra, moño con corbata, sol de mayo, regatón, asta, tahalí y bandas escoltas)",
    caption: "Bandera de ceremonia",
    fit: "contain",
  },
  {
    src: "/nosotros/significado-escudo-nacional.png",
    alt: "Infografía: significado del Escudo Nacional argentino (sol naciente, laurel, gorro frigio, pica, apretón de manos y óvalo)",
    caption: "Significado del Escudo Nacional",
    fit: "contain",
  },
];

const AUTOPLAY_MS = 6500;
const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

/**
 * Carrusel del bloque "Somos Banderas MDP": crossfade suave, autoplay que se
 * pausa al pasar el mouse / al enfocar / fuera de pantalla, swipe en mobile,
 * flechas de teclado y lightbox para ver las infografías en grande.
 */
export default function AboutCarousel() {
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const paused = hovered || focused || !inView || lightboxOpen || !!reduceMotion;

  const go = useCallback((delta: number) => {
    setState(([i]) => [(i + delta + slides.length) % slides.length, delta]);
  }, []);
  const goTo = (i: number) => setState(([cur]) => [i, i > cur ? 1 : -1]);

  // Autoplay sólo cuando se ve en pantalla.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.2;
    if (swipe < -60) go(1);
    else if (swipe > 60) go(-1);
  };

  const slide = slides[index];

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Imágenes de Banderas MDP"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="group/carousel relative aspect-square w-full overflow-hidden bg-white outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-reflection-400"
    >
      {/* Slides */}
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={index}
          custom={direction}
          variants={{
            enter: (d: number) => ({ opacity: 0, x: reduceMotion ? 0 : d * 40, scale: reduceMotion ? 1 : 1.02 }),
            center: { opacity: 1, x: 0, scale: 1 },
            exit: (d: number) => ({ opacity: 0, x: reduceMotion ? 0 : d * -40, scale: 1 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.7, ease: EASE }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={onDragEnd}
          className={`absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing ${
            slide.fit === "contain"
              ? "bg-gradient-to-br from-sky-reflection-50 to-sky-reflection-100 px-4 pb-[68px] pt-4 sm:px-7 sm:pb-[76px] sm:pt-7"
              : ""
          }`}
          role="group"
          aria-roledescription="diapositiva"
          aria-label={`${index + 1} de ${slides.length}: ${slide.caption}`}
        >
          {/* Infografías: tarjeta blanca centrada; fotos: a sangre */}
          <div
            className={`relative mx-auto h-full ${
              slide.fit === "contain"
                ? "aspect-square max-w-full overflow-hidden rounded-xl bg-white shadow-[0_18px_40px_-22px_rgba(6,75,135,0.45)] ring-1 ring-sky-reflection-100"
                : "w-full"
            }`}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              draggable={false}
              priority={index === 0}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={`pointer-events-none select-none ${slide.fit === "contain" ? "object-contain p-1.5" : "object-cover"}`}
            />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Precarga de las demás slides (para que el cambio sea instantáneo) */}
      <div className="hidden" aria-hidden>
        {slides.map((s, i) =>
          i === index ? null : <Image key={s.src} src={s.src} alt="" width={16} height={16} sizes="(max-width: 1024px) 100vw, 50vw" />
        )}
      </div>

      {/* Ampliar */}
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        aria-label="Ver imagen en grande"
        className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-brand-text-primary shadow-[0_6px_16px_-8px_rgba(11,31,51,0.45)] backdrop-blur-sm transition-all hover:scale-105 hover:bg-white lg:opacity-0 lg:group-hover/carousel:opacity-100 lg:group-focus-within/carousel:opacity-100"
      >
        <Maximize2 className="h-4 w-4" />
      </button>

      {/* Barra inferior: leyenda + indicadores + flechas */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-3 sm:p-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={slide.caption}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="truncate rounded-full bg-charcoal-blue-900/80 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-sm"
          >
            {slide.caption}
          </motion.span>
        </AnimatePresence>

        <div className="pointer-events-auto flex flex-shrink-0 items-center gap-1 rounded-full bg-white/90 p-1 shadow-[0_6px_16px_-8px_rgba(11,31,51,0.45)] backdrop-blur-sm">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Imagen anterior"
            className="grid h-8 w-8 place-items-center rounded-full text-brand-text-primary transition-colors hover:bg-sky-reflection-50 hover:text-sky-reflection-600"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5 px-1">
            {slides.map((s, i) => {
              const active = i === index;
              return (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Ir a la imagen ${i + 1}: ${s.caption}`}
                  aria-current={active}
                  className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-300 ${
                    active ? "w-7 bg-sky-reflection-100" : "w-1.5 bg-charcoal-blue-300 hover:bg-charcoal-blue-400"
                  }`}
                >
                  {/* Barra de progreso del autoplay (llena y quieta si está en pausa) */}
                  {active && (
                    <span
                      key={`${index}-${paused}`}
                      className={`absolute inset-y-0 left-0 rounded-full bg-sky-reflection-600 ${
                        paused ? "w-full" : "about-carousel-progress"
                      }`}
                      style={paused ? undefined : { animationDuration: `${AUTOPLAY_MS}ms` }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Imagen siguiente"
            className="grid h-8 w-8 place-items-center rounded-full text-brand-text-primary transition-colors hover:bg-sky-reflection-50 hover:text-sky-reflection-600"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* En un portal: el bloque padre anima con transform y eso rompería el position: fixed */}
      {mounted &&
        createPortal(
          <ImageLightbox
            images={slides.map((s) => s.src)}
            initialIndex={index}
            isOpen={lightboxOpen}
            onClose={() => setLightboxOpen(false)}
            productName="Banderas MDP"
          />,
          document.body
        )}
    </div>
  );
}
