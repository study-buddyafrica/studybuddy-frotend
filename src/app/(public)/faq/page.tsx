'use client';
import React, { useState } from "react";
import { FaChevronDown, FaQuestionCircle } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const faqData = [
  {
    question: "What is StudyBuddy Africa?",
    answer:
      "An online e-learning platform connecting learners across Africa with verified educators for curriculum-aligned 1-on-1 sessions, live classroom collaboration, and practice.",
  },
  {
    question: "How do I book an educator?",
    answer:
      "Browse our educators directory, review their credentials, subjects, and hourly rates, and schedule your preferred slot directly from their profile.",
  },
  {
    question: "What curricula and subjects do you offer?",
    answer:
      "We support Kenyan CBC and KCSE, British Cambridge (IGCSE/A-Levels), and University courses across Mathematics, Sciences, Languages, Computing, and Humanities.",
  },
  {
    question: "How are payments handled?",
    answer:
      "Payments are processed securely via Paystack using Mobile Money (M-Pesa) or Visa/Mastercard. Tutors are paid upon successful completion of sessions.",
  },
  {
    question: "Does the classroom work on mobile devices?",
    answer:
      "Yes. Our live interactive classroom is fully mobile-responsive and engineered for low-data bandwidth connections across Africa.",
  },
  {
    question: "Can parents track student progress?",
    answer:
      "Yes, parents have dedicated portal accounts to view upcoming lessons, attendance records, tutor feedback, and billing history.",
  },
];

export default function FAQPage() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const filtered = faqData.filter((item) =>
    item.question.toLowerCase().includes(search.toLowerCase()) ||
    item.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <div className="w-12 h-12 rounded-2xl bg-[#01B0F1]/10 text-[#01B0F1] flex items-center justify-center text-2xl mx-auto mb-4">
          <FaQuestionCircle />
        </div>
        <h1 className="text-4xl font-bold font-lilita text-[#015575] mb-2">
          Frequently Asked Questions
        </h1>
        <p className="text-gray-600 font-josefin max-w-lg mx-auto">
          Quick answers to common questions about our platform, classes, and subscriptions.
        </p>
        <div className="mt-8 max-w-md mx-auto">
          <input
            type="search"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-5 py-3 rounded-full border border-gray-200 outline-none focus:border-[#01B0F1] focus:ring-2 focus:ring-[#01B0F1]/20 font-josefin text-sm"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((item, index) => {
          const isOpen = activeIndex === index;
          return (
            <div
              key={item.question}
              className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(isOpen ? null : index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-semibold text-[#015575] font-josefin"
              >
                <span>{item.question}</span>
                <FaChevronDown
                  className={`text-xs text-[#01B0F1] transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-6 pb-5 text-sm text-gray-600 font-josefin leading-relaxed"
                  >
                    {item.answer}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
