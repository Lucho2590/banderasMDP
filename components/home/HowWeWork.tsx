import { Building2, Landmark, PenLine, School, Scissors, Sun, Trophy, Truck, Umbrella } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { ADDRESS } from "@/lib/contact";

const steps = [
  { icon: PenLine, title: "Cotizá", text: "Contanos qué necesitás: medidas, cantidad y uso." },
  { icon: Sun, title: "Diseñamos", text: "Preparamos la propuesta con tu escudo, logo o texto." },
  { icon: Scissors, title: "Fabricamos", text: "En nuestro taller, con telas y terminaciones de primera." },
  { icon: Truck, title: "Entregamos", text: `Retiro en ${ADDRESS} o envío a todo el país.` },
];

const sectors = [
  { icon: School, label: "Escuelas" },
  { icon: Landmark, label: "Municipios" },
  { icon: Trophy, label: "Clubes" },
  { icon: Building2, label: "Empresas" },
  { icon: Umbrella, label: "Balnearios" },
];

/** Proceso de pedidos a medida + rubros para los que trabajamos. */
export default function HowWeWork() {
  return (
    <section className="bg-brand-bg-secondary py-14 lg:py-[76px]">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionHeading eyebrow="Pedidos a medida" title="De la consulta a la entrega, sin vueltas" center />

        <ol className="mt-8 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-[18px]">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <li key={s.title} className="relative rounded-2xl border border-brand-border bg-white p-4 lg:p-6">
                <span className="absolute right-4 top-4 font-display text-[13px] font-extrabold text-charcoal-blue-300 lg:right-5 lg:top-5">
                  0{i + 1}
                </span>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-reflection-50 text-sky-reflection-600">
                  <Icon className="h-[22px] w-[22px]" />
                </span>
                <h3 className="mt-3.5 font-display text-base font-extrabold text-brand-text-primary lg:text-lg">{s.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-brand-text-secondary lg:text-[13.5px]">{s.text}</p>
              </li>
            );
          })}
        </ol>

        <div className="mt-10 flex flex-col gap-4 border-t border-brand-border pt-7 lg:flex-row lg:items-center lg:gap-8">
          <p className="whitespace-nowrap text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-brand-text-tertiary">
            Trabajamos para
          </p>
          <ul className="flex flex-1 flex-wrap gap-x-6 gap-y-3 lg:justify-between">
            {sectors.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.label} className="flex items-center gap-2 font-display text-[15px] font-bold text-charcoal-blue-500 lg:text-base">
                  <Icon className="h-5 w-5" />
                  {s.label}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
