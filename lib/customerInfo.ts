/**
 * Datos del cliente guardados en localStorage.
 *
 * El sitio ya NO pide estos datos (se sacó el diálogo del carrito: los toma el
 * agente de WhatsApp). Se mantiene sólo la lectura para visitantes que los
 * cargaron antes: si existen, se adjuntan al pedido y al carrito abandonado.
 */
export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
}

const CUSTOMER_INFO_KEY = "banderasMDP_customerInfo";

export function getCustomerInfo(): CustomerInfo | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(CUSTOMER_INFO_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as CustomerInfo;
  } catch {
    return null;
  }
}
