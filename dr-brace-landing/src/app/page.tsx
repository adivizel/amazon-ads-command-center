import Hero from "@/components/Hero";
import SocialProof from "@/components/SocialProof";
import PASSection from "@/components/PASSection";
import Features from "@/components/Features";
import BeforeAfter from "@/components/BeforeAfter";
import BundlePricing from "@/components/BundlePricing";
import FAQ from "@/components/FAQ";
import TrustBadges from "@/components/TrustBadges";
import Guarantee from "@/components/Guarantee";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <Hero />
      <SocialProof />
      <PASSection />
      <Features />
      <BeforeAfter />
      <BundlePricing />
      <FAQ />
      <TrustBadges />
      <Guarantee />
      <Footer />
    </main>
  );
}
