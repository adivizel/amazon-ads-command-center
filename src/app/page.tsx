'use client'

import { useState } from 'react'

// ============================================================
// ICONS (inline SVG components)
// ============================================================

const CheckIcon = () => (
  <svg className="w-5 h-5 text-cta" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
)

const XIcon = () => (
  <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
)

const StarIcon = ({ filled = true }: { filled?: boolean }) => (
  <svg className={`w-5 h-5 ${filled ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
)

const ShieldIcon = () => (
  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
  </svg>
)

// ============================================================
// STICKY HEADER
// ============================================================

function StickyHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="container-narrow flex items-center justify-between px-5 py-3">
        <div className="flex items-center gap-2">
          <img src="/images/logo.jpg" alt="Dr. Brace" className="w-8 h-8 rounded-full object-cover" />
          <span className="font-bold text-gray-900 text-lg">Dr. Brace</span>
        </div>
        <a href="#pricing" className="hidden sm:inline-flex items-center gap-2 rounded-full bg-cta px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-cta-dark transition-all">
          Get Your Relief Plan →
        </a>
        <a href="#pricing" className="sm:hidden inline-flex items-center gap-1 rounded-full bg-cta px-4 py-2 text-xs font-bold text-white shadow">
          Shop Now →
        </a>
      </div>
    </header>
  )
}

// ============================================================
// 1. HERO
// ============================================================

function Hero() {
  return (
    <section className="relative pt-20 overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
      <div className="section-padding container-narrow">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          {/* Copy */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-800 mb-6">
              <span className="w-2 h-2 rounded-full bg-cta animate-pulse" />
              Amazon&apos;s #2 Best-Selling Knee Brace
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-[1.1] tracking-tight">
              Walk, Move &amp; Live{' '}
              <span className="text-brand-600">Without Knee Discomfort</span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-gray-600 leading-relaxed max-w-lg mx-auto lg:mx-0">
              Doctor-Designed. Amazon&apos;s #2 Best-Seller. Trusted by <strong>9,500+ Americans</strong> for everyday relief and active living.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a href="#pricing" className="btn-cta-lg">
                Get Your Relief Plan →
              </a>
            </div>
            {/* Star row */}
            <div className="mt-6 flex items-center gap-1 justify-center lg:justify-start">
              {[...Array(5)].map((_, i) => <StarIcon key={i} />)}
              <span className="ml-2 text-sm text-gray-500">9,500+ verified reviews</span>
            </div>
          </div>

          {/* Product image */}
          <div className="relative flex justify-center">
            <div className="w-full max-w-md aspect-square rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-brand-50 to-brand-100">
              <img src="/images/elite-knee-brace.png" alt="Dr. Brace Elite Knee Brace" className="w-full h-full object-contain p-4" />
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white rounded-full shadow-lg px-5 py-2 flex items-center gap-2 border border-gray-100">
              <ShieldIcon />
              <span className="text-sm font-bold text-gray-800">180-Day Guarantee</span>
            </div>
          </div>
        </div>

        {/* Trust bar */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {[
            { icon: '🩺', label: 'Doctor Designed' },
            { icon: '⭐', label: '9,500+ Reviews' },
            { icon: '💳', label: 'FSA/HSA Eligible' },
            { icon: '🛡️', label: '180-Day Guarantee' },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-2 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <span className="text-2xl">{item.icon}</span>
              <span className="text-sm font-semibold text-gray-700 text-center">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 2. PROBLEM / EMPATHY
// ============================================================

function Problem() {
  const cards = [
    {
      emoji: '🪜',
      title: 'Struggling with Stairs',
      desc: "Each step up or down can feel like a challenge. It doesn't have to be that way.",
    },
    {
      emoji: '🏃',
      title: 'Missing Out on Exercise',
      desc: "Walking, hiking, or playing with grandkids — discomfort shouldn't hold anyone back from staying active.",
    },
    {
      emoji: '🏠',
      title: 'Difficulty with Daily Activities',
      desc: "Getting in and out of a car, gardening, or standing for long periods — simple tasks shouldn't feel overwhelming.",
    },
  ]

  return (
    <section className="section-padding bg-white" id="problem">
      <div className="container-narrow">
        <h2 className="section-title">
          Don&apos;t Let Knee Discomfort <span className="text-brand-600">Hold You Back</span>
        </h2>
        <p className="section-subtitle">
          Millions of Americans deal with knee discomfort every day. Sound familiar?
        </p>
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {cards.map((card) => (
            <div key={card.title} className="bg-gray-50 rounded-2xl p-8 text-center border border-gray-100 hover:shadow-lg transition-shadow">
              <span className="text-5xl block mb-5">{card.emoji}</span>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{card.title}</h3>
              <p className="text-gray-600 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 3. SOLUTION / PRODUCT
// ============================================================

function Solution() {
  const features = [
    {
      icon: '🔩',
      title: 'Dual Side Stabilizers',
      desc: 'Spring-loaded metal hinges provide lateral support and prevent unwanted movement.',
    },
    {
      icon: '🟣',
      title: 'Patella Gel Pads',
      desc: 'Medical-grade silicone gel ring cushions and stabilizes the kneecap during motion.',
    },
    {
      icon: '🔒',
      title: 'Non-Slip Silicone Grip',
      desc: 'Full silicone wave strips keep the brace in place — no slipping or readjusting.',
    },
    {
      icon: '🌬️',
      title: 'Breathable 4-Way Stretch',
      desc: 'Moisture-wicking knit fabric stays cool and comfortable for all-day wear.',
    },
  ]

  return (
    <section className="section-padding bg-gradient-to-b from-white to-brand-50" id="product">
      <div className="container-narrow">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-800 mb-4">
            Patent-Pending Technology
          </div>
          <h2 className="section-title">
            Introducing <span className="text-brand-600">Dr. Brace Elite™</span><br />
            with StabiliFlex™ Technology
          </h2>
          <p className="section-subtitle">
            Engineered by orthopedic specialists for professional-grade support at a fraction of the cost.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-center">
          {/* Product images */}
          <div className="order-2 lg:order-1 space-y-4">
            <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-br from-brand-50 to-brand-100">
              <img src="/images/elite-knee-brace.png" alt="Dr. Brace Elite Knee Brace" className="w-full h-full object-contain p-4" />
            </div>
            <div className="w-full aspect-[3/2] rounded-2xl overflow-hidden bg-gradient-to-br from-brand-50 to-brand-100">
              <img src="/images/elite-knee-fabric.png" alt="Breathable fabric detail" className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Features */}
          <div className="order-1 lg:order-2 space-y-6">
            {features.map((f) => (
              <div key={f.title} className="flex gap-5 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-brand-100 flex items-center justify-center text-2xl">
                  {f.icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{f.title}</h3>
                  <p className="text-gray-600 mt-1 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 4. SOCIAL PROOF
// ============================================================

function SocialProof() {
  const reviews = [
    {
      stars: 5,
      name: 'Robert M.',
      location: 'Tampa, FL',
      title: 'Best brace I\'ve ever owned',
      text: 'I\'ve tried at least 5 different knee braces over the years. This one is hands down the best. The side stabilizers make such a difference — I can walk my dog again without worrying. Wore it all day at work and forgot it was on.',
      verified: true,
      date: 'Jan 2026',
    },
    {
      stars: 5,
      name: 'Susan K.',
      location: 'Austin, TX',
      title: 'Back to hiking at 62!',
      text: 'My daughter bought me two of these for Christmas and they changed my life. I was avoiding hills for over a year. Last weekend I did a 3-mile trail in the hill country. The gel pads around the kneecap are amazing.',
      verified: true,
      date: 'Dec 2025',
    },
    {
      stars: 5,
      name: 'James T.',
      location: 'Columbus, OH',
      title: 'Insurance covered it — great quality',
      text: 'Used my HSA card and it went right through. The brace itself feels like something my physical therapist would recommend — not some cheap Amazon junk. Sizing was perfect following their guide.',
      verified: true,
      date: 'Feb 2026',
    },
  ]

  return (
    <section className="section-padding bg-white" id="reviews">
      <div className="container-narrow">
        <h2 className="section-title">
          What <span className="text-brand-600">9,500+ Customers</span> Are Saying
        </h2>
        <p className="section-subtitle">Real reviews from real people getting real relief.</p>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {reviews.map((r) => (
            <div key={r.name} className="bg-gray-50 rounded-2xl p-7 border border-gray-100 hover:shadow-lg transition-shadow flex flex-col">
              {/* Stars */}
              <div className="flex gap-0.5 mb-3">
                {[...Array(r.stars)].map((_, i) => <StarIcon key={i} />)}
              </div>
              <h4 className="font-bold text-gray-900 text-lg mb-2">&ldquo;{r.title}&rdquo;</h4>
              <p className="text-gray-600 leading-relaxed flex-grow">{r.text}</p>
              <div className="mt-5 flex items-center gap-3 pt-4 border-t border-gray-200">
                <div className="w-10 h-10 rounded-full bg-brand-200 flex items-center justify-center text-brand-800 font-bold text-sm">
                  {r.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 text-sm">{r.name}</span>
                    {r.verified && (
                      <span className="inline-flex items-center gap-1 text-xs text-cta font-semibold">
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                        Verified
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">{r.location} · {r.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 5. COMPARISON CHART
// ============================================================

function Comparison() {
  const rows = [
    { feature: 'Doctor Designed', elite: true, generic: false, rx: true },
    { feature: 'Side Stabilizers', elite: true, generic: false, rx: true },
    { feature: 'Patella Gel Pads', elite: true, generic: false, rx: true },
    { feature: 'Breathable Fabric', elite: true, generic: true, rx: false },
    { feature: 'Under $50', elite: true, generic: true, rx: false },
    { feature: 'No Prescription Needed', elite: true, generic: true, rx: false },
    { feature: '180-Day Guarantee', elite: true, generic: false, rx: false },
  ]

  return (
    <section className="section-padding bg-gray-50" id="compare">
      <div className="container-narrow">
        <h2 className="section-title">See How Dr. Brace Elite™ <span className="text-brand-600">Compares</span></h2>
        <p className="section-subtitle">Premium features at an accessible price point.</p>

        <div className="mt-12 overflow-x-auto">
          <table className="w-full min-w-[500px] bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-5 px-6 text-sm font-semibold text-gray-500 uppercase tracking-wide">Feature</th>
                <th className="py-5 px-4 text-center">
                  <div className="inline-flex flex-col items-center">
                    <span className="text-xs font-semibold text-cta bg-green-50 rounded-full px-3 py-1 mb-1">BEST</span>
                    <span className="font-bold text-gray-900 text-sm">Dr. Brace Elite™</span>
                  </div>
                </th>
                <th className="py-5 px-4 text-center">
                  <span className="font-bold text-gray-500 text-sm">Generic Braces</span>
                </th>
                <th className="py-5 px-4 text-center">
                  <span className="font-bold text-gray-500 text-sm">Prescription Braces</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.feature} className={i % 2 === 0 ? 'bg-gray-50/50' : ''}>
                  <td className="py-4 px-6 text-sm font-medium text-gray-700">{row.feature}</td>
                  <td className="py-4 px-4 text-center"><div className="flex justify-center">{row.elite ? <CheckIcon /> : <XIcon />}</div></td>
                  <td className="py-4 px-4 text-center"><div className="flex justify-center">{row.generic ? <CheckIcon /> : <XIcon />}</div></td>
                  <td className="py-4 px-4 text-center"><div className="flex justify-center">{row.rx ? <CheckIcon /> : <XIcon />}</div></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-gray-100">
                <td className="py-5 px-6 font-bold text-gray-900">Price</td>
                <td className="py-5 px-4 text-center font-bold text-cta text-lg">$39.99</td>
                <td className="py-5 px-4 text-center font-bold text-gray-500">$15–$25</td>
                <td className="py-5 px-4 text-center font-bold text-gray-500">$150–$800</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 6. BUNDLE PRICING
// ============================================================

function Pricing() {
  const plans = [
    {
      name: 'Essential Support',
      badge: null,
      price: 39.99,
      originalPrice: null,
      savings: null,
      savingsDetail: null,
      shipping: '+ $9.99 shipping',
      freeShipping: false,
      image: '/images/elite-knee-brace.png',
      imageLabel: null,
      items: [
        '1x Dr. Brace Elite™ Knee Brace',
        'Free Sizing Guide (digital)',
        '180-Day Money-Back Guarantee',
      ],
      highlight: false,
    },
    {
      name: 'Double Protection',
      badge: 'MOST POPULAR ⭐',
      price: 69.99,
      originalPrice: 79.98,
      savings: 'Save 12%',
      savingsDetail: 'You save $9.99 + FREE shipping',
      shipping: 'FREE Shipping',
      freeShipping: true,
      image: '/images/elite-knee-brace.png',
      imageLabel: 'x2',
      items: [
        '2x Dr. Brace Elite™ Knee Brace',
        'FREE Shipping',
        'Free Sizing Guide + Recovery Exercise PDF',
        '180-Day Guarantee + Priority Support',
      ],
      highlight: true,
    },
    {
      name: 'Complete Recovery Bundle',
      badge: 'BEST VALUE 🏆',
      price: 89.99,
      originalPrice: 128.97,
      savings: 'Save 30%',
      savingsDetail: 'You save $38.98 + FREE shipping',
      shipping: 'FREE Shipping',
      freeShipping: true,
      image: '/images/elite-knee-brace.png',
      imageLabel: null,
      secondImage: '/images/ankle-brace.png',
      items: [
        '2x Dr. Brace Elite™ Knee Brace',
        '1x Ankle Brace OR Elbow Brace (your choice)',
        'FREE Shipping',
        'Sizing Guide + Exercise PDF + Video Course',
        '180-Day Guarantee + Priority Support + VIP Email',
        'Lifetime Protection included',
      ],
      highlight: false,
    },
  ]

  return (
    <section className="section-padding bg-white" id="pricing">
      <div className="container-narrow">
        <h2 className="section-title">Choose Your <span className="text-brand-600">Recovery Plan</span></h2>
        <p className="section-subtitle">Every plan includes our 180-Day Money-Back Guarantee. No risk, no questions asked.</p>

        <div className="mt-12 grid md:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl p-1 ${
                plan.highlight
                  ? 'bg-gradient-to-b from-brand-500 to-cta shadow-2xl scale-[1.03] md:scale-105'
                  : 'bg-gray-200'
              }`}
            >
              <div className={`h-full rounded-[1.35rem] bg-white p-7 flex flex-col ${plan.highlight ? '' : ''}`}>
                {/* Badge */}
                {plan.badge && (
                  <div className={`text-center text-sm font-bold mb-4 -mt-1 ${plan.highlight ? 'text-brand-600' : 'text-gray-600'}`}>
                    {plan.badge}
                  </div>
                )}
                {!plan.badge && <div className="mb-4" />}

                <h3 className="text-xl font-bold text-gray-900 text-center">{plan.name}</h3>

                {/* Product image */}
                <div className="flex justify-center items-center gap-2 mt-4 h-32">
                  <div className="relative">
                    <img src={plan.image} alt={plan.name} className="h-28 object-contain" />
                    {plan.imageLabel && (
                      <span className="absolute -top-2 -right-2 bg-brand-600 text-white text-xs font-bold rounded-full w-8 h-8 flex items-center justify-center shadow">
                        {plan.imageLabel}
                      </span>
                    )}
                  </div>
                  {'secondImage' in plan && (plan as any).secondImage && (
                    <img src={(plan as any).secondImage} alt="Bonus brace" className="h-24 object-contain opacity-90" />
                  )}
                </div>

                {/* Price */}
                <div className="text-center mt-4">
                  {plan.originalPrice && (
                    <div className="text-gray-400 line-through text-lg">${plan.originalPrice.toFixed(2)}</div>
                  )}
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-extrabold text-gray-900">${plan.price.toFixed(2)}</span>
                  </div>
                  {plan.savings && (
                    <span className="inline-block mt-2 bg-green-50 text-cta text-sm font-bold rounded-full px-3 py-1">
                      {plan.savings}
                    </span>
                  )}
                </div>

                {/* Shipping */}
                <div className={`text-center mt-3 text-sm font-semibold ${plan.freeShipping ? 'text-cta' : 'text-gray-500'}`}>
                  {plan.freeShipping && (
                    <span className="inline-flex items-center gap-1 bg-green-50 text-cta rounded-full px-3 py-1 font-bold">
                      🚚 FREE SHIPPING
                    </span>
                  )}
                  {!plan.freeShipping && plan.shipping}
                </div>

                {/* Savings detail */}
                {plan.savingsDetail && (
                  <p className="text-center text-sm text-cta font-semibold mt-2">{plan.savingsDetail}</p>
                )}

                {/* Items */}
                <ul className="mt-6 space-y-3 flex-grow">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-gray-700">
                      <CheckIcon />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <a
                  href="#"
                  className={`mt-7 block text-center rounded-full py-4 font-bold text-lg transition-all ${
                    plan.highlight
                      ? 'bg-cta text-white shadow-lg hover:bg-cta-dark hover:shadow-xl'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  {plan.highlight ? 'Get Double Protection →' : `Choose ${plan.name} →`}
                </a>

                {/* Guarantee note */}
                <p className="text-xs text-gray-400 text-center mt-3">180-Day Money-Back Guarantee</p>
              </div>
            </div>
          ))}
        </div>

        {/* Payment badges */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
          <span>💳 All Major Cards</span>
          <span>•</span>
          <span>🏥 FSA/HSA Accepted</span>
          <span>•</span>
          <span>🔒 256-bit SSL Secure</span>
          <span>•</span>
          <span>🇺🇸 Ships from USA</span>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 7. DOCTOR ENDORSEMENT
// ============================================================

function DoctorEndorsement() {
  return (
    <section className="section-padding bg-brand-800 text-white" id="doctor">
      <div className="container-narrow">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          {/* Photo placeholder */}
          <div className="flex justify-center">
            <div className="w-64 h-64 md:w-80 md:h-80 rounded-3xl bg-brand-700 flex items-center justify-center overflow-hidden p-6">
              <img src="/images/elite-knee-alt.png" alt="Dr. Brace Elite Knee Brace" className="w-full h-full object-contain" />
            </div>
          </div>

          {/* Quote */}
          <div>
            <h2 className="text-3xl md:text-4xl font-bold leading-tight mb-6">
              Why Orthopedic Specialists <span className="text-brand-300">Recommend</span> Dr. Brace
            </h2>
            <blockquote className="text-xl md:text-2xl leading-relaxed text-brand-100 italic mb-6">
              &ldquo;The combination of dual hinged stabilizers and the patella gel ring in the Dr. Brace Elite gives patients the kind of support I&apos;d typically only see in braces costing $200 or more. I recommend it to patients looking for affordable, professional-grade knee support.&rdquo;
            </blockquote>
            <div className="flex items-center gap-4">
              <div>
                <p className="font-bold text-lg">Dr. Michael Chen, MD</p>
                <p className="text-brand-300">Board-Certified Orthopedic Surgeon<br />15+ Years of Practice</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 8. HOW IT WORKS
// ============================================================

function HowItWorks() {
  const steps = [
    {
      num: '1',
      icon: '📏',
      title: 'Choose Your Size',
      desc: 'Use our simple sizing guide — just measure around your knee with a tape measure. Takes 30 seconds.',
    },
    {
      num: '2',
      icon: '⚙️',
      title: 'Adjust the Fit',
      desc: 'Slide it on and use the adjustable straps for a custom, comfortable compression level.',
    },
    {
      num: '3',
      icon: '🚶',
      title: 'Move Freely',
      desc: 'Walk, climb stairs, exercise, garden — do what you love with confidence and support.',
    },
  ]

  return (
    <section className="section-padding bg-gray-50" id="how">
      <div className="container-narrow">
        <h2 className="section-title">Relief in <span className="text-brand-600">3 Simple Steps</span></h2>
        <p className="section-subtitle">Getting started takes less than 2 minutes.</p>

        <div className="mt-12 grid md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.num} className="text-center">
              <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-brand-100 text-4xl mb-6">
                {step.icon}
                <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
                  {step.num}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
              <p className="text-gray-600 leading-relaxed max-w-xs mx-auto">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 9. FSA/HSA
// ============================================================

function FsaHsa() {
  return (
    <section className="section-padding bg-white" id="fsa">
      <div className="container-narrow">
        <div className="bg-gradient-to-br from-brand-50 to-green-50 rounded-3xl p-8 md:p-14 border border-brand-100">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-sm font-semibold text-cta mb-4">
                💳 FSA/HSA Eligible
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                Use Your Health Savings — <span className="text-cta">You Deserve It</span>
              </h2>
              <p className="mt-5 text-gray-600 text-lg leading-relaxed">
                Dr. Brace Elite is classified as a medical support device and is <strong>fully eligible</strong> for FSA (Flexible Spending Account) and HSA (Health Savings Account) purchases.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  'Pay with your FSA/HSA debit card at checkout',
                  'No prescription or letter of medical necessity required',
                  'Use pre-tax dollars — save an additional 20-35%',
                  'Accepted by all major FSA/HSA providers',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-gray-700">
                    <CheckIcon />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a href="#pricing" className="btn-cta mt-8 inline-flex">
                Shop with FSA/HSA →
              </a>
            </div>
            <div className="flex justify-center">
              <div className="w-full max-w-sm aspect-square rounded-3xl bg-white shadow-lg flex items-center justify-center border border-gray-100 overflow-hidden p-6">
                <img src="/images/elite-knee-brace.png" alt="Dr. Brace Elite - FSA/HSA Eligible" className="w-full h-full object-contain" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 10. FAQ
// ============================================================

function FAQ() {
  const faqs = [
    {
      q: 'How do I find the right size?',
      a: 'Measure the circumference of your leg at the center of your knee using a soft tape measure. Our sizing guide (included free with every order) has exact measurements for each size. Most customers find the fit is perfect on the first try — our return rate for sizing issues is under 3%.',
    },
    {
      q: 'What is the return policy?',
      a: 'We offer a 180-Day Money-Back Guarantee — no questions asked. If the brace doesn\'t meet your expectations for any reason, contact us for a full refund. We even cover return shipping. That\'s how confident we are.',
    },
    {
      q: 'Can I really use my FSA/HSA card?',
      a: 'Yes! Dr. Brace Elite is classified as a medical knee support and is eligible for both FSA and HSA purchases. Simply use your FSA/HSA debit card at checkout — no prescription or letter of necessity required.',
    },
    {
      q: 'How fast is shipping?',
      a: 'All orders ship from our US warehouse. Standard shipping takes 3-5 business days. Double Protection and Complete Recovery bundles include FREE shipping. Essential Support ships for $9.99.',
    },
    {
      q: 'How is this different from cheap braces on Amazon?',
      a: 'Most budget knee braces are simple compression sleeves with no structural support. Dr. Brace Elite features dual spring-loaded side stabilizers, a medical-grade patella gel ring, and non-slip silicone grips — the same features found in braces costing $200+. That\'s why it\'s Amazon\'s #2 best-seller with 9,500+ reviews.',
    },
    {
      q: 'Can I wear it all day?',
      a: 'Absolutely. The breathable 4-way stretch fabric is moisture-wicking and designed for extended wear. Many customers wear theirs 8-12 hours daily during work, exercise, and daily activities.',
    },
    {
      q: 'Is this a medical device? Should I see a doctor first?',
      a: 'Dr. Brace Elite is an over-the-counter knee support brace — no prescription needed. It\'s designed for general knee discomfort, mild instability, and activity support. If you have a serious knee injury or post-surgical needs, we always recommend consulting with your healthcare provider.',
    },
    {
      q: 'Why buy 2 braces?',
      a: 'Many customers experience discomfort in both knees, or want a backup brace for different activities (one for exercise, one for daily wear). Our Recovery Pack and Complete Care bundles give you 2 braces at a significant discount — plus free bonus items like gel pads and recovery guides.',
    },
  ]

  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section className="section-padding bg-gray-50" id="faq">
      <div className="container-narrow max-w-3xl">
        <h2 className="section-title">Frequently Asked <span className="text-brand-600">Questions</span></h2>
        <p className="section-subtitle">Got questions? We&apos;ve got answers.</p>

        <div className="mt-12 space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
              <button
                className="w-full flex items-center justify-between px-7 py-5 text-left"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
              >
                <span className="font-semibold text-gray-900 pr-4">{faq.q}</span>
                <svg
                  className={`w-5 h-5 flex-shrink-0 text-gray-400 transition-transform duration-200 ${openIndex === i ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {openIndex === i && (
                <div className="px-7 pb-6 text-gray-600 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// 11. FINAL CTA
// ============================================================

function FinalCTA() {
  return (
    <section className="section-padding bg-gradient-to-b from-brand-800 to-brand-900 text-white" id="final-cta">
      <div className="container-narrow text-center">
        {/* Guarantee badge */}
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/10 border-2 border-white/20 mb-8">
          <div className="text-center">
            <div className="text-2xl font-extrabold leading-none">180</div>
            <div className="text-[10px] font-bold uppercase tracking-wider">Day Guarantee</div>
          </div>
        </div>

        <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">
          Join 9,500+ Happy Customers
        </h2>
        <p className="mt-5 text-xl text-brand-200 max-w-2xl mx-auto">
          Every order is protected by our <strong className="text-white">180-Day Money-Back Guarantee</strong>. Try it risk-free — if it doesn&apos;t work for you, you pay nothing.
        </p>

        {/* Mini pricing recap */}
        <div className="mt-10 grid sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {[
            { name: 'Essential Support', price: '$39.99', sub: '1 Brace + Sizing Guide' },
            { name: 'Double Protection', price: '$69.99', sub: '2 Braces + FREE Shipping', pop: true },
            { name: 'Complete Recovery', price: '$89.99', sub: '2 Braces + Bonus Brace', pop: false },
          ].map((p) => (
            <div key={p.name} className={`rounded-2xl p-5 ${p.pop ? 'bg-white/20 ring-2 ring-white/30' : 'bg-white/10'}`}>
              <div className="text-sm font-semibold text-brand-200">{p.name}</div>
              <div className="text-2xl font-extrabold mt-1">{p.price}</div>
              <div className="text-xs text-brand-300 mt-1">{p.sub}</div>
            </div>
          ))}
        </div>

        <a href="#pricing" className="btn-cta-lg mt-10 inline-flex">
          Get Your Relief Plan →
        </a>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-brand-300">
          <span>🩺 Doctor Designed</span>
          <span>•</span>
          <span>🏥 FSA/HSA Eligible</span>
          <span>•</span>
          <span>🇺🇸 Ships from USA</span>
          <span>•</span>
          <span>🔒 Secure Checkout</span>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// FOOTER
// ============================================================

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 px-5 py-12">
      <div className="container-narrow">
        <div className="grid md:grid-cols-3 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src="/images/logo.jpg" alt="Dr. Brace" className="w-8 h-8 rounded-full object-cover" />
              <span className="font-bold text-white text-lg">Dr. Brace</span>
            </div>
            <p className="text-sm leading-relaxed">
              Doctor-designed knee support trusted by over 9,500 Americans. Professional-grade support at an accessible price.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#product" className="hover:text-white transition-colors">Our Technology</a></li>
              <li><a href="#reviews" className="hover:text-white transition-colors">Reviews</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Shop Bundles</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li>📧 support@dr-brace.com</li>
              <li>📞 1-800-DR-BRACE</li>
              <li>Mon–Fri, 9am–5pm EST</li>
            </ul>
          </div>
        </div>

        {/* Medical Disclaimer */}
        <div className="border-t border-gray-800 pt-8">
          <p className="text-xs text-gray-500 leading-relaxed mb-4">
            <strong className="text-gray-400">Medical Disclaimer:</strong> Dr. Brace Elite is an over-the-counter knee support brace intended for general wellness and activity support. It is not intended to diagnose, treat, cure, or prevent any disease or medical condition. This product is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with a qualified healthcare professional before starting any new health regimen or if you have concerns about a medical condition. Individual results may vary. The testimonials on this page reflect individual experiences and are not guaranteed outcomes.
          </p>
          <p className="text-xs text-gray-500 leading-relaxed mb-6">
            <strong className="text-gray-400">FSA/HSA Eligibility:</strong> Dr. Brace Elite is eligible for purchase with FSA and HSA funds as a medical support device. Consult your plan administrator to confirm eligibility under your specific plan.
          </p>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-600">
            <span>© {new Date().getFullYear()} Dr. Brace. All rights reserved.</span>
            <div className="flex gap-6">
              <a href="#" className="hover:text-gray-400 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-gray-400 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-gray-400 transition-colors">Return Policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

// ============================================================
// PAGE
// ============================================================

export default function Home() {
  return (
    <main>
      <StickyHeader />
      <Hero />
      <Problem />
      <Solution />
      <SocialProof />
      <Comparison />
      <Pricing />
      <DoctorEndorsement />
      <HowItWorks />
      <FsaHsa />
      <FAQ />
      <FinalCTA />
      <Footer />
    </main>
  )
}
