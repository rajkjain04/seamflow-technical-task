import { Capabilities } from "@/components/landing/capabilities";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { RevealOnScroll } from "@/components/landing/reveal-on-scroll";
import { Standard } from "@/components/landing/standard";

/**
 * The overview page. Static: no data is fetched, so it is prerendered at build time.
 * RevealOnScroll is the one client piece: it renders nothing and reveals the
 * `data-reveal` blocks in the sections above as they scroll into view.
 */
export default function OverviewPage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Standard />
      <Capabilities />
      <FinalCta />
      <RevealOnScroll />
    </>
  );
}
