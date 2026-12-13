"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, X } from "lucide-react";
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  type FaqCategoryId,
  filterFaqItems,
} from "./faqData";

export default function FaqClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<FaqCategoryId>("all");
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const availableCategories = useMemo(() => {
    return FAQ_CATEGORIES.filter(
      (cat) =>
        cat.id === "all" || FAQ_ITEMS.some((item) => item.category === cat.id),
    );
  }, []);

  const filteredItems = useMemo(() => {
    return filterFaqItems(FAQ_ITEMS, searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
  };

  return (
    <div className="mx-auto max-w-[880px] px-4 sm:px-6">
      {/* Search Input */}
      <div className="mx-auto max-w-xl">
        <label htmlFor="faq-search-input" className="sr-only">
          Search frequently asked questions
        </label>
        <div className="relative flex items-center">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 h-5 w-5 text-[#40484d]"
          />
          <input
            id="faq-search-input"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search questions or keywords..."
            className="w-full rounded-2xl border border-[#c0c7ce] bg-white py-3.5 pl-12 pr-11 text-sm sm:text-base text-[#171c20] placeholder:text-[#70787e] shadow-xs transition-colors focus:border-[#015575] focus:outline-none focus:ring-2 focus:ring-[#2abcfe]/40"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search query"
              className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#40484d] hover:bg-[#eaf5ff] hover:text-[#003d55] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        role="group"
        aria-label="Filter questions by category"
        className="mt-6 flex flex-wrap items-center justify-center gap-2.5"
      >
        {availableCategories.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedCategory(category.id)}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] ${
                isSelected
                  ? "bg-[#015575] text-white shadow-xs"
                  : "border border-[#c0c7ce]/80 bg-white text-[#40484d] hover:border-[#015575] hover:text-[#003d55]"
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {/* Result Count Status */}
      <div className="mt-6 flex items-center justify-between text-xs font-medium text-[#40484d]">
        <span aria-live="polite">
          Showing {filteredItems.length} of {FAQ_ITEMS.length} questions
        </span>
        {(searchQuery.trim().length > 0 || selectedCategory !== "all") && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="font-semibold text-[#015575] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] rounded"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Accordion List or Empty State */}
      {filteredItems.length === 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 rounded-2xl border border-[#c0c7ce]/70 bg-white p-8 text-center shadow-xs"
        >
          <p className="text-base font-bold text-[#003d55]">
            No matching questions found
          </p>
          <p className="mt-2 text-sm text-[#40484d]">
            Try adjusting your search keywords or selecting a different category.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#015575] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#003d55] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575]"
          >
            Show all questions
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-3.5">
          {filteredItems.map((item) => {
            const isOpen = openId === item.id;
            const buttonId = `faq-button-${item.id}`;
            const panelId = `faq-panel-${item.id}`;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border bg-white transition-shadow ${
                  isOpen
                    ? "border-[#2abcfe] shadow-sm"
                    : "border-[#c0c7ce]/70 shadow-xs hover:border-[#8cc8ed]"
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-bold text-[#003d55] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#015575] rounded-2xl"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 text-[#015575] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="px-6 pb-5 pt-0 text-sm leading-relaxed text-[#40484d]"
                >
                  <p>{item.answer}</p>
                  {item.links && item.links.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {item.links.map((link) => (
                        <Link
                          key={link.href + link.label}
                          href={link.href}
                          className="inline-flex items-center text-xs font-bold text-[#015575] underline decoration-[#2abcfe] underline-offset-4 hover:text-[#003d55] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015575] rounded"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
