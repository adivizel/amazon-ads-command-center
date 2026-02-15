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
import ScrollAnimationWrapper from "@/components/ScrollAnimationWrapper";
import StickyCTA from "@/components/StickyCTA";

export default function Home() {
  return (
    <main>
      <StickyCTA />
      <Hero />
      <ScrollAnimationWrapper>
        <SocialProof />
      </ScrollAnimationWrapper>
      <ScrollAnimationWrapper>
        <PASSection />
      </ScrollAnimationWrapper>
      <ScrollAnimationWrapper>
        <Features />
      </ScrollAnimationWrapper>
      <ScrollAnimationWrapper>
        <BeforeAfter />
      </ScrollAnimationWrapper>
      <ScrollAnimationWrapper>
        <PricingSection />
      </ScrollAnimationWrapper>
      <ScrollAnimationWrapper>
        <FAQSection />
      </ScrollAnimationWrapper>
      <ScrollAnimationWrapper>
        <TrustBadges />
      </ScrollAnimationWrapper>
      <ScrollAnimationWrapper>
        <Guarantee />
      </ScrollAnimationWrapper>
      <ScrollAnimationWrapper>
        <Footer />
      </ScrollAnimationWrapper>
    </main>
  );
}
