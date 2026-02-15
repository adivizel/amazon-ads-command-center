"use client";

const phases = [
  {
    id: "problem",
    icon: "⚠️",
    heading: "Knee Pain Is Stealing Your Life",
    text: "Every step hurts. Stairs feel impossible. You've given up morning walks, playing with your kids, and the activities you love — all because of relentless knee pain that won't quit.",
    accent: "border-red-500",
    iconBg: "bg-red-500/10",
  },
  {
    id: "agitate",
    icon: "😤",
    heading: "Most Braces Make It Worse",
    text: "You've tried the bulky, uncomfortable braces from the drugstore. They slip down, dig into your skin, and barely provide support. Some cost a fortune and still end up in a drawer after a week.",
    accent: "border-orange-500",
    iconBg: "bg-orange-500/10",
  },
  {
    id: "solve",
    icon: "✅",
    heading: "Dr. Brace Elite with StabiliFlex Technology",
    text: "Engineered with our patented StabiliFlex Technology, the Dr. Brace Elite delivers targeted compression and 360° stabilization — so lightweight you forget you're wearing it, so effective you'll wonder how you lived without it.",
    accent: "border-brand-gold",
    iconBg: "bg-brand-gold/10",
  },
];

export default function PASSection() {
  return (
    <section
      id="PASSection"
      data-section="PASSection"
      className="bg-brand-dark py-16 px-4 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-3xl font-bold text-brand-white md:text-4xl mb-4">
          There&apos;s a <span className="text-brand-gold">Better Way</span>
        </h2>
        <p className="text-center text-brand-muted mb-12 max-w-2xl mx-auto">
          Discover why over 22,000 customers switched to Dr.&nbsp;Brace Elite.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {phases.map((phase) => (
            <div
              key={phase.id}
              data-phase={phase.id}
              className={`rounded-2xl border-l-4 ${phase.accent} bg-brand-card p-6 md:p-8 flex flex-col gap-4`}
            >
              <div
                className={`w-14 h-14 rounded-full ${phase.iconBg} flex items-center justify-center text-2xl`}
              >
                {phase.icon}
              </div>
              <h3 className="text-xl font-semibold text-brand-white">
                {phase.heading}
              </h3>
              <p className="text-brand-muted leading-relaxed">{phase.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
