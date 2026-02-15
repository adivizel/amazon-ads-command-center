export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="footer"
      data-section="Footer"
      className="bg-brand-dark border-t border-brand-gold/10 py-12 px-4"
    >
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-brand-white font-bold text-lg mb-3">Dr. Brace</h3>
            <p className="text-brand-muted text-sm leading-relaxed">
              Premium orthopedic support trusted by 22,000+ customers. Featuring
              patented StabiliFlex Technology for superior knee stabilization.
            </p>
          </div>

          <div>
            <h3 className="text-brand-white font-bold text-lg mb-3">Quick Links</h3>
            <nav aria-label="Footer navigation">
              <ul className="space-y-2">
                <li><a href="#privacy" className="text-brand-muted hover:text-brand-gold text-sm transition-colors">Privacy Policy</a></li>
                <li><a href="#terms" className="text-brand-muted hover:text-brand-gold text-sm transition-colors">Terms of Service</a></li>
                <li><a href="#refund" className="text-brand-muted hover:text-brand-gold text-sm transition-colors">Refund Policy</a></li>
                <li><a href="#shipping" className="text-brand-muted hover:text-brand-gold text-sm transition-colors">Shipping Info</a></li>
              </ul>
            </nav>
          </div>

          <div>
            <h3 className="text-brand-white font-bold text-lg mb-3">Contact</h3>
            <ul className="space-y-2 text-brand-muted text-sm">
              <li data-testid="contact-email">support@drbrace.com</li>
              <li>Mon–Fri, 9AM–5PM EST</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-brand-gold/10 pt-6">
          <p className="text-brand-muted text-xs text-center mb-3" data-testid="disclaimer">
            Disclaimer: This product is not intended to diagnose, treat, cure, or prevent any
            disease. Results may vary. Consult your physician before starting any new health
            regimen. This site is not a part of Facebook or Meta Platforms, Inc.
          </p>
          <p className="text-brand-muted text-xs text-center" data-testid="copyright">
            © {currentYear} Dr. Brace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
