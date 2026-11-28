/**
 * Datos de contacto de Banderas MDP — fuente única de verdad.
 *
 * Todos los links de WhatsApp del sitio salen de acá (`waLink` o
 * `WHATSAPP_PHONE`). No hardcodear el número en otros archivos.
 */

/**
 * WhatsApp en formato wa.me (sin `+` ni separadores).
 * Celular argentino: 54 + 9 + característica + número. El 9 es obligatorio,
 * sin él wa.me puede no encontrar el chat.
 */
export const WHATSAPP_PHONE = "5492235416600";
export const WHATSAPP_DISPLAY = "223 541 6600";

/** Teléfono fijo rotativo (distinto del WhatsApp). */
export const PHONE = "2234739600";
export const PHONE_DISPLAY = "223 473 9600";

export const EMAIL = "banderas@banderasmdp.com.ar";

export const ADDRESS = "San Lorenzo 3145";
export const ADDRESS_FULL = "San Lorenzo 3145, Mar del Plata";
export const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=San+Lorenzo+3145,+Mar+del+Plata,+Buenos+Aires,+Argentina";

export const INSTAGRAM_HANDLE = "banderasmdp";
export const INSTAGRAM_URL = "https://www.instagram.com/banderasmdp/";
export const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=100017825207091";

/** Años de trayectoria. EDITAR si cambia. */
export const YEARS_EXPERIENCE = 40;

/**
 * Marca un CTA de WhatsApp contextual (hero, banda de cierre, consulta de
 * producto, checkout…). Mientras alguno esté en pantalla, el botón flotante
 * (components/WhatsAppButton) se oculta para no duplicar el canal.
 *
 * Uso: <a href={waLink("...")} {...WA_CTA}>…</a>
 */
export const WA_CTA = { "data-wa-cta": "" } as const;

/** Arma un link de WhatsApp, opcionalmente con mensaje prellenado. */
export function waLink(text?: string): string {
  const base = `https://wa.me/${WHATSAPP_PHONE}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
