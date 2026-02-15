const features = [
  {
    icon: "🔬",
    title: "StabiliFlex™ Technology",
    description:
      "Our patented dual-spring stabilizer system delivers 360° support while allowing natural movement — engineered for lasting relief.",
    highlight: true,
  },
  {
    icon: "🌬️",
    title: "Breathable 3D Knit",
    description:
      "Moisture-wicking, ventilated fabric keeps you cool and dry during all-day wear — no more sweaty, uncomfortable braces.",
  },
  {
    icon: "⚙️",
    title: "Adjustable Compression Fit",
    description:
      "Dual side straps let you dial in the perfect level of compression and support for your unique needs.",
  },
  {
    icon: "🪶",
    title: "Ultra-Lightweight Design",
    description:
      "At only 7.8 oz, you'll barely notice it under clothing. Move freely without bulk or restriction.",
  },
  {
    icon: "🏥",
    title: "Medical-Grade Construction",
    description:
      "Built with the same materials used in clinical orthopedic devices. FSA/HSA eligible for easy reimbursement.",
  },
  {
    icon: "✅",
    title: "Universal Left & Right",
    description:
      "One brace fits either knee with a symmetrical wraparound design — no guessing, no hassle.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      data-section="Features"
      className="bg-brand-dark py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-brand-white mb-4">
            Why 22,000+ Customers Choose{" "}
            <span className="text-brand-gold">Dr. Brace Elite</span>
          </h2>
          <p className="text-brand-muted max-w-2xl mx-auto text-lg">
            Engineered with StabiliFlex™ Technology for support that moves with
            you — not against you.
          </p>
        </div>

        {/* StabiliFlex hero callout */}
        <div className="bg-gradient-to-r from-brand-gold/10 to-brand-accent/10 border border-brand-gold/30 rounded-2xl p-6 sm:p-8 mb-12 text-center">
          <span className="text-4xl mb-3 block">🔬</span>
          <h3 className="text-2xl sm:text-3xl font-bold text-brand-gold mb-3">
            StabiliFlex™ Technology
          </h3>
          <p className="text-brand-white max-w-xl mx-auto">
            Our patented dual-spring stabilizer system provides medical-grade
            joint support while preserving your full range of motion — so you can
            stay active without compromise.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className={`bg-brand-card rounded-xl p-6 ${
                feature.highlight
                  ? "ring-2 ring-brand-gold/50 shadow-lg shadow-brand-gold/10"
                  : ""
              }`}
            >
              <span className="text-3xl mb-3 block">{feature.icon}</span>
              <h3 className="text-lg font-semibold text-brand-white mb-2">
                {feature.title}
              </h3>
              <p className="text-brand-muted text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
