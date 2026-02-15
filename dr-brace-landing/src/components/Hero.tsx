"use client";

export default function Hero() {
  const scrollToPricing = () => {
    const el = document.getElementById("pricing");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="hero"
      data-section="Hero"
      className="relative min-h-screen flex items-center bg-gradient-to-b from-brand-navy via-brand-dark to-brand-dark overflow-hidden"
    >
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.08),transparent_70%)]" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
          {/* Copy */}
          <div className="flex-1 text-center lg:text-left">
            {/* FSA/HSA Badge */}
            <span
              data-testid="fsa-hsa-badge"
              className="inline-block mb-6 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase bg-brand-gold/10 text-brand-gold border border-brand-gold/30"
            >
              ✓ FSA / HSA Eligible
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight text-brand-white mb-6">
              End Knee Pain{" "}
              <span className="text-brand-gold">Today</span>
            </h1>

            <p className="text-lg sm:text-xl text-brand-muted max-w-xl mx-auto lg:mx-0 mb-4">
              Powered by <span className="text-brand-white font-semibold">StabiliFlex Technology</span> — the
              physician-designed support system trusted by{" "}
              <span className="text-brand-white font-semibold">22,000+ happy customers</span>.
            </p>

            <p className="text-sm text-brand-muted mb-8">
              ⭐⭐⭐⭐⭐ 4.5 average · 180-day money-back guarantee
            </p>

            <button
              onClick={scrollToPricing}
              className="inline-block px-8 py-4 rounded-lg text-lg font-bold bg-brand-gold hover:bg-brand-gold-light text-brand-navy transition-colors duration-200 shadow-lg shadow-brand-gold/20"
            >
              Get Your Brace Now
            </button>
          </div>

          {/* Hero Image */}
          <div className="flex-1 flex justify-center lg:justify-end">
            <div className="relative w-72 h-72 sm:w-96 sm:h-96">
              <div className="absolute inset-0 rounded-full bg-brand-accent/10 blur-3xl" />
              <img
                src="/images/hero-knee-brace.png"
                alt="Dr. Brace Elite Knee Brace"
                className="relative z-10 w-full h-full object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
