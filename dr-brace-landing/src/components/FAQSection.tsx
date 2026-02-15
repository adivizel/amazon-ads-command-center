"use client";

import { useState } from "react";

const faqs = [
  {
    question: "How do I find my correct size?",
    answer:
      "Measure the circumference of your leg 4 inches above the center of your kneecap. Small fits 14\"–16\", Medium 16\"–18\", Large 18\"–20\", XL 20\"–22\". If you're between sizes, we recommend sizing up for a more comfortable fit.",
  },
  {
    question: "What materials is the Dr. Brace Elite made from?",
    answer:
      "The brace features medical-grade breathable neoprene with our proprietary StabiliFlex Technology reinforcement system. The interior uses moisture-wicking fabric to keep your skin dry and comfortable during extended wear.",
  },
  {
    question: "What does the 180-day guarantee cover?",
    answer:
      "Our 180-day money-back guarantee covers any defects in materials or workmanship, and also applies if you're simply not satisfied with the brace for any reason. Just contact our support team for a full refund — no questions asked.",
  },
  {
    question: "Can I use FSA/HSA funds to purchase this brace?",
    answer:
      "Yes! The Dr. Brace Elite Knee Brace is FSA and HSA eligible. You can use your pre-tax health spending account funds to purchase it. Save your receipt for reimbursement through your benefits provider.",
  },
  {
    question: "How long does shipping take?",
    answer:
      "Standard shipping takes 3–5 business days within the continental US. Orders of 2+ braces ship FREE. Single brace orders include a flat $9.99 shipping fee. Expedited shipping options are available at checkout.",
  },
  {
    question: "Can I wear the brace all day during activities?",
    answer:
      "Absolutely. The Dr. Brace Elite is designed for all-day comfort — whether you're walking, exercising, working, or resting. The breathable materials and StabiliFlex Technology provide targeted support without restricting natural movement.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      data-section="faq"
      className="bg-brand-dark py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-brand-white text-center mb-4">
          Frequently Asked Questions
        </h2>
        <p className="text-brand-muted text-center mb-10">
          Everything you need to know about the Dr. Brace Elite Knee Brace.
        </p>

        <div className="space-y-3" data-testid="faq-list">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="bg-brand-card rounded-lg overflow-hidden border border-brand-navy/30"
              >
                <button
                  onClick={() => toggle(index)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left"
                  aria-expanded={isOpen}
                  data-testid={`faq-question-${index}`}
                >
                  <span className="text-brand-white font-medium pr-4">
                    {faq.question}
                  </span>
                  <span
                    className={`text-brand-gold text-xl transition-transform duration-300 ${
                      isOpen ? "rotate-45" : "rotate-0"
                    }`}
                  >
                    +
                  </span>
                </button>
                <div
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                  }`}
                  data-testid={`faq-answer-${index}`}
                >
                  <p className="px-5 pb-4 text-brand-muted leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
