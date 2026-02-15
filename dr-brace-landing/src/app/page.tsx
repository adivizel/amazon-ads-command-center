import Hero from "@/components/Hero";
import SocialProof from "@/components/SocialProof";
import PASSection from "@/components/PASSection";
import Features from "@/components/Features";
import BeforeAfter from "@/components/BeforeAfter";
import PricingSection from "@/components/PricingSection";
import FAQSection from "@/components/FAQSection";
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
      <PricingSection />
      <FAQSection />
      <TrustBadges />
      <Guarantee />
      <Footer />
    </main>
  );
}
