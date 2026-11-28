/** Encabezado de sección de la home: línea amarilla + eyebrow + título. */
export default function SectionHeading({
  eyebrow,
  title,
  center = false,
  light = false,
}: {
  eyebrow: string;
  title: string;
  center?: boolean;
  light?: boolean;
}) {
  return (
    <div className={center ? "text-center" : ""}>
      <p
        className={`flex items-center gap-2.5 text-[11.5px] font-extrabold uppercase tracking-[0.16em] ${
          center ? "justify-center" : ""
        } ${light ? "text-sky-reflection-200" : "text-sky-reflection-600"}`}
      >
        <span className="h-[3px] w-[22px] rounded-full bg-sun" />
        {eyebrow}
      </p>
      <h2
        className={`mt-3 font-display text-[clamp(1.5rem,3vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.03em] ${
          light ? "text-white" : "text-brand-text-primary"
        }`}
      >
        {title}
      </h2>
    </div>
  );
}
