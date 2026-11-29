import { Capabilities } from "@/components/landing/capabilities";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Standard } from "@/components/landing/standard";

/** The overview page. Static: no data is fetched, so it is prerendered at build time. */
export default function OverviewPage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Standard />
      <Capabilities />
      <FinalCta />
    </>
  );
}
