"use client";

import { useEffect, useRef, useState } from "react";

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const animated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !animated.current) {
          animated.current = true;
          const duration = 1500;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            setCount(Math.floor(progress * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} data-testid="animated-counter">
      {count.toLocaleString()}{suffix}
    </span>
  );
}

function StarRating() {
  return (
    <div className="flex items-center gap-1" aria-label="5 out of 5 stars">
      {[...Array(5)].map((_, i) => (
        <svg key={i} className="w-5 h-5 text-brand-gold fill-current" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

const stats = [
  { value: 22000, suffix: "+", label: "5-Star Reviews", icon: "⭐" },
  { value: 150000, suffix: "+", label: "Happy Customers", icon: "👥" },
  { value: 500000, suffix: "+", label: "Units Sold", icon: "📦" },
  { value: 180, suffix: " Day", label: "Money-Back Guarantee", icon: "🛡️" },
];

const trustedBy = ["Forbes Health", "Healthline", "Men's Health", "WebMD", "Runner's World"];

export default function SocialProof() {
  return (
    <section
      id="social-proof"
      data-section="SocialProof"
      className="bg-brand-dark py-12 md:py-16 border-t border-b border-brand-card"
    >
      <div className="max-w-6xl mx-auto px-4">
        {/* Star rating banner */}
        <div className="flex flex-col items-center gap-3 mb-10">
          <StarRating />
          <p className="text-brand-white text-lg md:text-xl font-semibold">
            Rated by <span className="text-brand-gold">22,000+</span> Verified Customers
          </p>
          <p className="text-brand-muted text-sm">America&apos;s #1 Rated Knee Brace</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-10">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-brand-card rounded-xl p-5 text-center border border-brand-card hover:border-brand-gold/30 transition-colors"
            >
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-2xl md:text-3xl font-bold text-brand-gold">
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-brand-muted text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* As seen on */}
        <div className="text-center">
          <p className="text-brand-muted text-xs uppercase tracking-widest mb-4">As Seen On</p>
          <div className="flex flex-wrap justify-center gap-6 md:gap-10">
            {trustedBy.map((name) => (
              <span
                key={name}
                className="text-brand-muted/60 text-sm md:text-base font-medium hover:text-brand-white transition-colors"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
