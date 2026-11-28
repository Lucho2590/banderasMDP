"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { YEARS_EXPERIENCE } from "@/lib/contact";

/**
 * Bloque "Nosotros": imagen a la izquierda + copy a la derecha.
 *
 * NOTA DE IMAGEN: PLACEHOLDER de baja resolución. Reemplazar por una foto real
 * de detalle de confección/costura de una bandera argentina y quitar el marcador.
 */
export default function AboutShort() {
  return (
    <section id="nosotros" className="scroll-mt-40 bg-white pb-14 pt-14 lg:pb-[76px] lg:pt-16">
      <div className="container mx-auto px-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 overflow-hidden rounded-[20px] bg-[#F3F9FC] lg:grid-cols-2"
        >
          {/* Imagen - PLACEHOLDER */}
          <div className="relative min-h-[240px] lg:min-h-[390px]">
            <Image
              src="/productos/ceremonia/argentina-bonaerense.jpg"
              alt="Confección de banderas en el taller de Banderas MDP"
              fill
              quality={90}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <span className="absolute right-3 top-3 rounded-md bg-brand-text-primary/45 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">
              Imagen de muestra · reemplazar por foto real
            </span>
          </div>

          {/* Copy */}
          <div className="px-6 py-9 lg:p-14">
            <p className="flex items-center gap-2.5 text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-sky-reflection-600">
              <span className="h-[3px] w-[22px] rounded-full bg-sun" />
              Somos Banderas MDP
            </p>
            <h2 className="mt-4 font-display text-[clamp(1.75rem,3.2vw,2.25rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-brand-text-primary">
              Más de {YEARS_EXPERIENCE} años fabricando banderas
            </h2>
            <p className="mt-5 text-base leading-relaxed text-brand-text-secondary">
              Atención personalizada y productos pensados para instituciones, empresas,
              clubes, colegios, comercios y particulares.
            </p>
            <Link
              href="/contacto"
              className="group mt-7 inline-flex h-12 items-center justify-center rounded-xl border-[1.5px] border-sky-reflection-200 bg-white px-6 text-[15px] font-bold text-sky-reflection-600 transition-colors hover:border-sky-reflection-600"
            >
              Contactanos
              <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
