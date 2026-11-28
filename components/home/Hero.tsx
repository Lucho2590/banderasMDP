"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { motion } from "framer-motion";
import { YEARS_EXPERIENCE } from "@/lib/contact";

const checks = ["Fabricación propia", "Envíos a todo el país", "Compra segura"];

/**
 * Hero institucional: copy + CTAs a la izquierda, dos fotos a la derecha.
 *
 * NOTA DE IMÁGENES: son fotos de producto de baja resolución (400px). Reemplazar
 * por fotos propias del taller / productos en alta (mínimo 1200px de ancho).
 */
export default function Hero() {
  return (
    <section className="bg-gradient-to-b from-white to-brand-bg-secondary">
      <div className="container mx-auto grid grid-cols-1 items-center gap-10 px-4 pb-14 pt-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 lg:px-8 lg:pb-[70px] lg:pt-14">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2.5 text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-sky-reflection-600"
          >
            <span className="h-[3px] w-[22px] rounded-full bg-sun" />
            Fábrica de banderas · Mar del Plata
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-4 max-w-[600px] font-display text-[clamp(1.95rem,4.2vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-brand-text-primary"
          >
            Banderas oficiales e institucionales, hechas en nuestro taller.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-4 max-w-[520px] text-base leading-relaxed text-brand-text-secondary md:text-[17.5px]"
          >
            Comprá online lo que tenemos en stock o pedinos un presupuesto para tu escuela,
            municipio, club o empresa.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-7 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              href="/contacto"
              className="group inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-sky-reflection-600 px-6 text-[15px] font-bold text-white transition-colors hover:bg-sky-reflection-700"
            >
              Pedir presupuesto
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/tienda"
              className="inline-flex h-[52px] items-center justify-center rounded-xl border-[1.5px] border-sky-reflection-200 bg-white px-6 text-[15px] font-bold text-sky-reflection-600 transition-colors hover:border-sky-reflection-600"
            >
              Ir a la tienda
            </Link>
          </motion.div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-semibold text-brand-text-primary">
            {checks.map((c) => (
              <li key={c} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-whatsapp" strokeWidth={2.5} />
                {c}
              </li>
            ))}
          </ul>
        </div>

        {/* Fotos */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative grid h-[260px] grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)] gap-3 sm:h-[340px] lg:h-[400px] lg:gap-3.5"
        >
          <figure className="relative overflow-hidden rounded-2xl shadow-hero-panel">
            <Image
              src="/productos/ceremonia/argentina-bonaerense.jpg"
              alt="Bandera de ceremonia con sol bordado"
              fill
              priority
              sizes="(max-width: 1024px) 60vw, 30vw"
              className="object-cover"
            />
          </figure>
          <figure className="relative mt-10 overflow-hidden rounded-2xl shadow-hero-panel lg:mt-[70px]">
            <Image
              src="/productos/ceremonia/bandas.jpg"
              alt="Banda con flecos dorados"
              fill
              sizes="(max-width: 1024px) 40vw, 20vw"
              className="object-cover"
            />
          </figure>
          <div className="absolute -bottom-4 left-3 flex items-center gap-3 rounded-2xl border-l-4 border-sun bg-white px-4 py-3 shadow-[0_18px_40px_-16px_rgba(11,31,51,0.35)] lg:-left-6 lg:bottom-7">
            <b className="font-display text-[28px] font-extrabold tracking-[-0.04em] text-sky-reflection-600">
              +{YEARS_EXPERIENCE}
            </b>
            <span className="text-[12.5px] font-semibold leading-tight text-brand-text-primary">
              años de
              <br />
              trayectoria
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
