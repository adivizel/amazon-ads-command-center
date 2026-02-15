import Hero from "@/components/Hero";
import SocialProof from "@/components/SocialProof";
import ProblemAgitateSolve from "@/components/ProblemAgitateSolve";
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
      <ProblemAgitateSolve />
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
