"use client";

// =============================================
// ShopFaqSection - FAQ semantique et interactive
// Typographie Quicksand stricte :
// - H2 & Questions : font-quicksand font-bold
// - Reponses / Paragraphes : font-quicksand font-normal / fin
// =============================================

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { BOUTIQUE_FAQ_ITEMS } from '@/data/boutiqueFaq';

interface ShopFaqSectionProps {
    className?: string;
}

export default function ShopFaqSection({ className = '' }: ShopFaqSectionProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggleAccordion = (idx: number) => {
        setOpenIndex((prev) => (prev === idx ? null : idx));
    };

    return (
        <section 
            id="faq" 
            aria-labelledby="titre-faq"
            className={`py-12 font-quicksand ${className}`}
        >
            <div className="max-w-4xl mx-auto space-y-6">
                
                {/* H2 officiel : Quicksand Bold */}
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-2xl bg-naaya-terracotta/10 text-naaya-terracotta flex items-center justify-center shrink-0">
                        <HelpCircle className="w-5 h-5" />
                    </div>
                    <h2 
                        id="titre-faq" 
                        className="font-quicksand text-2xl sm:text-3xl font-bold text-naaya-dark"
                    >
                        Questions fréquentes sur la boîte à histoires
                    </h2>
                </div>

                {/* Accordeon FAQ accessible */}
                <div className="space-y-3">
                    {BOUTIQUE_FAQ_ITEMS.map((item, index) => {
                        const isOpen = openIndex === index;
                        return (
                            <div 
                                key={item.question}
                                className="bg-white rounded-2xl border border-naaya-dark/10 shadow-xs overflow-hidden transition-all duration-200"
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleAccordion(index)}
                                    aria-expanded={isOpen}
                                    aria-controls={`faq-answer-${index}`}
                                    id={`faq-question-${index}`}
                                    className="w-full px-6 py-5 flex items-center justify-between text-left font-quicksand font-bold text-base sm:text-lg text-naaya-dark hover:text-naaya-terracotta transition-colors cursor-pointer gap-4"
                                >
                                    <span>{item.question}</span>
                                    <ChevronDown 
                                        className={`w-5 h-5 text-naaya-terracotta shrink-0 transition-transform duration-300 ${
                                            isOpen ? 'rotate-180' : ''
                                        }`} 
                                    />
                                </button>

                                {isOpen && (
                                    <div 
                                        id={`faq-answer-${index}`}
                                        role="region"
                                        aria-labelledby={`faq-question-${index}`}
                                        className="px-6 pb-5 pt-1 text-sm sm:text-base text-naaya-dark/80 font-quicksand font-normal leading-relaxed border-t border-naaya-dark/5"
                                    >
                                        <p>{item.answer}</p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

            </div>
        </section>
    );
}
