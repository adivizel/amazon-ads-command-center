export default function TrustBadges() {
  const badges = [
    {
      icon: (
        <svg className="w-8 h-8 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      title: "FSA/HSA Eligible",
      description: "Use your pre-tax health dollars",
      testId: "badge-fsa-hsa",
    },
    {
      icon: (
        <svg className="w-8 h-8 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      title: "Secure Checkout",
      description: "256-bit SSL encrypted payment",
      testId: "badge-secure-checkout",
    },
    {
      icon: (
        <svg className="w-8 h-8 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "180-Day Money-Back Guarantee",
      description: "Full refund, no questions asked",
      testId: "badge-money-back",
    },
    {
      icon: (
        <svg className="w-8 h-8 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
        </svg>
      ),
      title: "Free Shipping",
      description: "On 2+ brace bundles",
      testId: "badge-free-shipping",
    },
  ];

  return (
    <section
      id="trust-badges"
      data-section="TrustBadges"
      className="bg-brand-dark py-16 px-4"
    >
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-brand-white text-center mb-10">
          Why Thousands Trust Dr. Brace
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {badges.map((badge) => (
            <div
              key={badge.testId}
              data-testid={badge.testId}
              className="flex flex-col items-center text-center bg-brand-card rounded-xl p-6 border border-brand-gold/20"
            >
              <div className="mb-3">{badge.icon}</div>
              <h3 className="text-brand-white font-semibold text-sm md:text-base mb-1">
                {badge.title}
              </h3>
              <p className="text-brand-muted text-xs md:text-sm">
                {badge.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
