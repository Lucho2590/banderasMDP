"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Lleva la página arriba de todo al navegar a otra ruta.
 *
 * Next.js no hace scroll si el comienzo de la página nueva "ya se ve" en la
 * ventana: si uno estaba apenas scrolleado, la página nueva arrancaba
 * scrolleada y quedaba debajo del header fijo (y sin la barra de anuncios).
 *
 * No interviene con anclas (/#nosotros) ni con atrás/adelante, donde el
 * navegador restaura la posición anterior.
 */
export default function ScrollToTop() {
  const pathname = usePathname();
  const isHistoryNav = useRef(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    const onPop = () => {
      isHistoryNav.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (isHistoryNav.current) {
      isHistoryNav.current = false;
      return;
    }
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
