"use client";

import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { motion } from "framer-motion";
import {
  ADDRESS,
  EMAIL,
  FACEBOOK_URL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  MAPS_URL,
  PHONE,
  PHONE_DISPLAY,
  WHATSAPP_DISPLAY,
  WA_CTA,
  YEARS_EXPERIENCE,
  waLink,
} from "@/lib/contact";

/** Accesos a la tienda por orden (sin cargar datos de Firestore en el footer). */
const shopLinks = [
  { href: "/tienda", label: "Todos los productos" },
  { href: "/tienda?orden=mas-vendidos", label: "Más vendidos" },
  { href: "/tienda?orden=nuevos", label: "Novedades" },
];

const companyLinks = [
  { href: "/", label: "Inicio" },
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Pedir presupuesto" },
  { href: "/contacto", label: "Contacto" },
];

const linkCls = "flex items-center gap-2 py-1 text-[13.5px] text-charcoal-blue-400 transition-colors hover:text-white";

export default function Footer() {
  return (
    <footer className="bg-baltic-blue-900 text-white">
      <div className="container mx-auto px-4 pb-8 pt-12 lg:px-8 lg:pt-14">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-2 gap-x-8 gap-y-9 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr]"
        >
          {/* Marca */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="inline-block" aria-label="Banderas MDP — Inicio">
              <Image
                src="/brand/banderasmdp-logo.png"
                alt="Banderas MDP"
                width={485}
                height={167}
                className="h-[64px] w-auto"
              />
            </Link>
            <p className="mt-3 max-w-[300px] text-[13.5px] leading-relaxed text-charcoal-blue-400">
              Fabricación propia de banderas, estandartes y accesorios desde hace más de{" "}
              {YEARS_EXPERIENCE} años.
            </p>
            <div className="mt-5 flex gap-2.5">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram: ${INSTAGRAM_HANDLE}`}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Tienda */}
          <div>
            <h4 className="mb-3 font-display text-sm font-extrabold text-white">Tienda</h4>
            <ul>
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkCls}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Empresa */}
          <div>
            <h4 className="mb-3 font-display text-sm font-extrabold text-white">Empresa</h4>
            <ul>
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkCls}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacto */}
          <div className="col-span-2 lg:col-span-1">
            <h4 className="mb-3 font-display text-sm font-extrabold text-white">Contacto</h4>
            <ul>
              <li>
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  <MapPin className="h-3.5 w-3.5 flex-shrink-0" /> {ADDRESS}, Mar del Plata
                </a>
              </li>
              <li>
                <a href={`tel:${PHONE}`} className={linkCls}>
                  <Phone className="h-3.5 w-3.5 flex-shrink-0" /> {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a href={waLink()} {...WA_CTA} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  <MessageCircle className="h-3.5 w-3.5 flex-shrink-0" /> WhatsApp {WHATSAPP_DISPLAY}
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} className={linkCls}>
                  <Mail className="h-3.5 w-3.5 flex-shrink-0" /> {EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </motion.div>

        <div className="mt-10 flex flex-col items-center gap-1.5 border-t border-white/10 pt-6 text-center text-xs text-charcoal-blue-400 md:flex-row md:justify-between md:text-left">
          <p>© {new Date().getFullYear()} Banderas Mar del Plata. Todos los derechos reservados.</p>
          <p>Diseñado por OG comunicación y diseño</p>
        </div>
      </div>
    </footer>
  );
}
