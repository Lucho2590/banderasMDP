"use client";

import { MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { waLink } from "@/lib/contact";

/**
 * Botón flotante de WhatsApp: el único acceso global al canal (el header ya no
 * tiene botón). Se oculta mientras haya un CTA contextual marcado con `WA_CTA`
 * (ver lib/contact.ts) en pantalla, así nunca se ven dos juntos.
 */
const CTA_SELECTOR = "[data-wa-cta]";
/** Demora antes de mostrarse por primera vez. */
const INITIAL_DELAY_MS = 1500;
/** Evita parpadeos al scrollear entre CTAs cercanos. */
const SHOW_DEBOUNCE_MS = 250;

/** true mientras haya al menos un CTA de WhatsApp contextual visible. */
function useContextualCtaVisible() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScreen = new Set<Element>();
    const observed = new WeakSet<Element>();
    const sync = () => setVisible(onScreen.size > 0);

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      sync();
    });

    const scan = () => {
      // Los CTAs que se desmontan (cambio de ruta, modal cerrado) no disparan
      // el IntersectionObserver: hay que limpiarlos a mano.
      for (const el of onScreen) if (!el.isConnected) onScreen.delete(el);
      document.querySelectorAll(CTA_SELECTOR).forEach((el) => {
        if (observed.has(el)) return;
        observed.add(el);
        io.observe(el);
      });
      sync();
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return visible;
}

export default function WhatsAppButton() {
  const [ready, setReady] = useState(false);
  const [show, setShow] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const ctaVisible = useContextualCtaVisible();

  useEffect(() => {
    const t = setTimeout(() => setReady(true), INITIAL_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ready || ctaVisible) {
      setShow(false);
      return;
    }
    const t = setTimeout(() => setShow(true), SHOW_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [ready, ctaVisible]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="wa-float"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed bottom-20 right-5 z-40"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <motion.a
            href={waLink("¡Hola! Me gustaría consultar sobre sus productos.")}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escribinos por WhatsApp"
            className="relative flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp shadow-xl transition-colors hover:bg-whatsapp-hover"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
          >
            {/* Un único pulso al aparecer (antes era infinito). */}
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-full bg-whatsapp"
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
            />
            <MessageCircle className="relative z-10 h-7 w-7 text-white" />
          </motion.a>

          <AnimatePresence>
            {showTooltip && (
              <motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.15 }}
                className="pointer-events-none absolute inset-y-0 right-[68px] flex items-center whitespace-nowrap"
              >
                <div className="rounded-xl bg-brand-text-primary px-4 py-3 text-white shadow-xl">
                  <div className="text-sm font-semibold">¿Necesitás ayuda?</div>
                  <div className="text-xs text-white/70">Chateá con nosotros</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
