const testimonials = [
  {
    name: "Jennifer M.",
    age: 54,
    quote:
      "I went from barely being able to walk up stairs to hiking 3 miles every morning. The Dr. Brace Elite gave me my life back.",
    rating: 5,
    verified: true,
  },
  {
    name: "Robert K.",
    age: 62,
    quote:
      "After my knee surgery, I thought my golf days were over. Six weeks with this brace and I'm back on the course — pain-free.",
    rating: 5,
    verified: true,
  },
  {
    name: "Maria S.",
    age: 47,
    quote:
      "I was skeptical, but the StabiliFlex support is real. I can finally keep up with my kids at the park without wincing.",
    rating: 5,
    verified: true,
  },
];

const beforeItems = [
  { icon: "😣", text: "Constant knee pain with every step" },
  { icon: "🚫", text: "Avoiding stairs, walks, and activities you love" },
  { icon: "💊", text: "Relying on painkillers just to get through the day" },
  { icon: "😞", text: "Feeling older than your years" },
];

const afterItems = [
  { icon: "🏃", text: "Moving freely without pain or stiffness" },
  { icon: "⛰️", text: "Back to hiking, golf, gardening & more" },
  { icon: "✨", text: "Natural support — no drugs, no side effects" },
  { icon: "😊", text: "Feeling confident and active again" },
];

export default function BeforeAfter() {
  return (
    <section
      id="before-after"
      data-section="BeforeAfter"
      className="py-16 md:py-24 bg-brand-dark"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-brand-white mb-4">
            The <span className="text-brand-gold">Transformation</span> Is Real
          </h2>
          <p className="text-brand-muted text-lg max-w-2xl mx-auto">
            See how the Dr. Brace Elite Knee Brace is changing lives — one step
            at a time.
          </p>
        </div>

        {/* Before / After Cards */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8 mb-16">
          {/* Before */}
          <div
            data-block="before"
            className="bg-brand-card rounded-2xl p-6 md:p-8 border border-red-900/30"
          >
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">❌</span>
              <h3 className="text-xl md:text-2xl font-bold text-red-400">
                Before Dr. Brace
              </h3>
            </div>
            <ul className="space-y-4">
              {beforeItems.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">{item.icon}</span>
                  <span className="text-brand-muted text-base">
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* After */}
          <div
            data-block="after"
            className="bg-brand-card rounded-2xl p-6 md:p-8 border border-brand-gold/30"
          >
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">✅</span>
              <h3 className="text-xl md:text-2xl font-bold text-brand-gold">
                After Dr. Brace
              </h3>
            </div>
            <ul className="space-y-4">
              {afterItems.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">{item.icon}</span>
                  <span className="text-brand-white text-base">
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Testimonials */}
        <div className="mb-4">
          <h3 className="text-2xl md:text-3xl font-bold text-brand-white text-center mb-8">
            Real Stories from{" "}
            <span className="text-brand-gold">Real Customers</span>
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div
                key={i}
                data-testimonial={i}
                className="bg-brand-card rounded-xl p-6 border border-brand-gold/10"
              >
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <span key={j} className="text-brand-gold text-sm">
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-brand-muted italic mb-4">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-brand-white font-semibold text-sm">
                    {t.name}, {t.age}
                  </span>
                  {t.verified && (
                    <span className="text-xs text-green-400 flex items-center gap-1">
                      ✓ Verified Purchase
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
