"use client";

import { useState, useEffect } from "react";

export default function StickyCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const heroEl = document.getElementById("hero");
      if (!heroEl) return;
      const heroBottom = heroEl.getBoundingClientRect().bottom;
      setVisible(heroBottom < 0);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      data-testid="sticky-cta"
      className={`fixed bottom-0 left-0 right-0 z-50 md:hidden bg-brand-navy/95 backdrop-blur-sm border-t border-brand-gold/30 px-4 py-3 transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <a
        href="#pricing"
        className="block w-full bg-brand-gold text-brand-dark font-bold text-center py-3 rounded-lg text-lg hover:bg-yellow-400 transition-colors"
      >
        Get Your Brace Now →
      </a>
    </div>
  );
}
