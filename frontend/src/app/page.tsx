import { Capabilities } from "@/components/landing/capabilities";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { RevealOnScroll } from "@/components/landing/reveal-on-scroll";
import { Standard } from "@/components/landing/standard";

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
