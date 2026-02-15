export default function Guarantee() {
  return (
    <section
      id="guarantee"
      data-section="Guarantee"
      className="bg-brand-navy py-20 px-4"
    >
      <div className="max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-brand-gold/10 border-2 border-brand-gold mb-6" data-testid="guarantee-seal">
          <svg className="w-12 h-12 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>

        <h2 className="text-3xl md:text-4xl font-bold text-brand-white mb-4">
          180-Day Money-Back Guarantee
        </h2>

        <p className="text-brand-muted text-lg md:text-xl leading-relaxed mb-6">
          We&apos;re so confident in the Dr. Brace Elite Knee Brace that we back every
          purchase with a <span className="text-brand-gold font-semibold">full 180-day guarantee</span>.
          If you&apos;re not completely satisfied with your results, simply contact us for a
          hassle-free, full refund. No questions asked.
        </p>

        <p className="text-brand-muted text-sm">
          Your satisfaction is our top priority. Every order is protected.
        </p>
      </div>
    </section>
  );
}
