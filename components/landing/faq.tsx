"use client";

import { useState } from "react";
import { useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "Do I need a Shopify account to scan?",
    answer:
      "No. You only need your public Shopify store URL. StoreScope AI analyzes the visible storefront without requiring permissions or OAuth.",
  },
  {
    question: "How does the AI decide what matters most?",
    answer:
      "StoreScope groups findings by conversion impact, trust, copy clarity, and mobile friction so operators can work from the highest-leverage issues first.",
  },
  {
    question: "What happens when I hit the free scan limit?",
    answer:
      "You can keep access to existing reports and upgrade when you need more monthly scans, deeper history, or competitor intelligence.",
  },
  {
    question: "Can I cancel anytime?",
    answer:
      "Yes. No lock-ins, no cancellation fees, and access continues through the end of the current billing period.",
  },
  {
    question: "Is there a money-back guarantee?",
    answer:
      "Yes. StoreScope is positioned with a 14-day guarantee so teams can evaluate whether the reports produce actionable storefront improvements.",
  },
];

function FaqItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <motion.article
      className="surface-panel overflow-hidden rounded-[24px]"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left"
      >
        <span className="text-base font-semibold text-[#2f241d]">
          {question}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#8d7767] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <p className="border-t border-[#eadcc8] px-5 py-4 text-sm leading-7 text-[#6f5b4d]">
              {answer}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}

export function Faq() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="faq" className="relative px-6 py-20 lg:px-8 lg:py-28">
      <div ref={ref} className="mx-auto max-w-4xl">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-sm font-medium uppercase tracking-widest text-[#b56649]">
            FAQ
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#2f241d] sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mt-4 text-lg text-[#6f5b4d]">
            Answers for store owners before they run their first scan.
          </p>
        </motion.div>

        <div className="mt-12 space-y-4">
          {faqs.map((faq) => (
            <FaqItem
              key={faq.question}
              question={faq.question}
              answer={faq.answer}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
