const AMAZON_URL = 'https://www.amazon.com/dp/B09F6SNKT4';

const tiers = [
  {
    name: '1x Knee Brace',
    price: '$39.99',
    shipping: '+$9.99 shipping',
    freeShipping: false,
    badge: null,
    features: [
      '1x Dr. Brace Elite Knee Brace',
      'StabiliFlex Technology',
      '180-Day Money-Back Guarantee',
      'FSA/HSA Eligible',
    ],
    highlight: false,
  },
  {
    name: '2x Knee Brace',
    price: '$69.99',
    shipping: 'FREE shipping',
    freeShipping: true,
    badge: 'MOST POPULAR',
    features: [
      '2x Dr. Brace Elite Knee Brace',
      'StabiliFlex Technology',
      '180-Day Money-Back Guarantee',
      'FSA/HSA Eligible',
      'Save $10 vs buying separately',
    ],
    highlight: true,
  },
  {
    name: '2x Knee Brace + Ankle Brace',
    price: '$89.99',
    shipping: 'FREE shipping',
    freeShipping: true,
    badge: 'BEST VALUE',
    features: [
      '2x Dr. Brace Elite Knee Brace',
      '1x Dr. Brace Ankle Brace',
      'StabiliFlex Technology',
      '180-Day Money-Back Guarantee',
      'FSA/HSA Eligible',
      'Complete joint support bundle',
    ],
    highlight: false,
  },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="bg-brand-dark py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-brand-white text-center mb-4">
          Choose Your Bundle
        </h2>
        <p className="text-brand-muted text-center mb-12 max-w-2xl mx-auto">
          Join 22,000+ customers who trust Dr. Brace for premium knee support
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative rounded-2xl p-6 flex flex-col ${
                tier.highlight
                  ? 'bg-brand-card border-2 border-brand-gold scale-105 shadow-xl shadow-brand-gold/10'
                  : 'bg-brand-card border border-brand-muted/20'
              }`}
            >
              {tier.badge && (
                <div
                  className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    tier.badge === 'MOST POPULAR'
                      ? 'bg-brand-gold text-brand-dark'
                      : 'bg-brand-accent text-brand-white'
                  }`}
                >
                  {tier.badge}
                </div>
              )}

              <h3 className="text-xl font-semibold text-brand-white mt-4 mb-2 text-center">
                {tier.name}
              </h3>

              <div className="text-center mb-4">
                <span className="text-4xl font-bold text-brand-gold">{tier.price}</span>
                <span
                  className={`block text-sm mt-1 ${
                    tier.freeShipping ? 'text-green-400 font-semibold' : 'text-brand-muted'
                  }`}
                >
                  {tier.shipping}
                </span>
              </div>

              <ul className="flex-1 space-y-3 mb-6">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-brand-muted text-sm">
                    <span className="text-brand-gold mt-0.5">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <a
                href={AMAZON_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`block w-full text-center py-3 px-6 rounded-lg font-bold transition-all ${
                  tier.highlight
                    ? 'bg-brand-gold text-brand-dark hover:bg-yellow-400'
                    : 'bg-brand-gold/20 text-brand-gold hover:bg-brand-gold/30 border border-brand-gold/40'
                }`}
              >
                Buy Now on Amazon
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
