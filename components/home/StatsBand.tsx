import { YEARS_EXPERIENCE } from "@/lib/contact";

const stats = [
  { value: `+${YEARS_EXPERIENCE} años`, label: "fabricando en Mar del Plata" },
  { value: "100%", label: "fabricación propia" },
  { value: "Todo el país", label: "con envíos a domicilio" },
  { value: "Compra segura", label: "pedido confirmado por WhatsApp" },
];

/** Franja azul de cifras debajo del hero. */
export default function StatsBand() {
  return (
    <section className="bg-sky-reflection-600 text-sky-reflection-100">
      <div className="container mx-auto grid grid-cols-2 px-4 lg:grid-cols-4 lg:px-8">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`px-3 py-5 lg:px-6 lg:py-7 ${i % 2 === 1 ? "border-l border-white/15" : ""} ${
              i >= 2 ? "border-t border-white/15 lg:border-t-0" : ""
            } ${i === 2 ? "lg:border-l" : ""} ${i === 0 ? "lg:pl-0" : ""}`}
          >
            <b className="block font-display text-lg font-extrabold tracking-[-0.03em] text-white lg:text-[25px]">
              {s.value}
            </b>
            <span className="text-[12.5px] lg:text-[13.5px]">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
