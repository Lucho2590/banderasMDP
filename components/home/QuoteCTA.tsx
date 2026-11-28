import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { WA_CTA, WHATSAPP_DISPLAY, waLink } from "@/lib/contact";

/** Banda de cierre de la home: presupuesto + WhatsApp. */
export default function QuoteCTA() {
  return (
    <section className="bg-gradient-baltic py-12 lg:py-[52px]">
      <div className="container mx-auto flex flex-col gap-6 px-4 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <h2 className="font-display text-[23px] font-extrabold tracking-[-0.03em] text-white lg:text-[28px]">
            ¿Necesitás banderas para tu institución?
          </h2>
          <p className="mt-1.5 text-sky-reflection-200">
            Pedinos un presupuesto sin compromiso: te respondemos a la brevedad.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/contacto"
            className="inline-flex h-[52px] items-center justify-center rounded-xl bg-white px-6 text-[15px] font-bold text-sky-reflection-600 transition-colors hover:bg-sky-reflection-50"
          >
            Pedir presupuesto
          </Link>
          <a
            href={waLink("Hola, quería pedir un presupuesto.")}
            {...WA_CTA}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-whatsapp px-6 text-[15px] font-bold text-white transition-colors hover:bg-whatsapp-hover"
          >
            <MessageCircle className="h-[18px] w-[18px]" />
            {WHATSAPP_DISPLAY}
          </a>
        </div>
      </div>
    </section>
  );
}
