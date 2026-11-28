import Hero from "@/components/home/Hero";
import StatsBand from "@/components/home/StatsBand";
import ShopHighlights from "@/components/home/ShopHighlights";
import AboutShort from "@/components/home/AboutShort";
import HowWeWork from "@/components/home/HowWeWork";
import QuoteCTA from "@/components/home/QuoteCTA";

/**
 * Home institucional. La tienda completa vive en /tienda: acá sólo van las
 * categorías y 4 destacados que llevan a ella.
 */
export default function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
      <StatsBand />
      <ShopHighlights />
      <AboutShort />
      <HowWeWork />
      <QuoteCTA />
    </div>
  );
}
