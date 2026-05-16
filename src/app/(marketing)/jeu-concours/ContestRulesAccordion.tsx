"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ContestRule } from "@/config/contest-campaign";

interface ContestRulesAccordionProps {
  rules: ContestRule[];
}

export default function ContestRulesAccordion({ rules }: ContestRulesAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleRule = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="w-full space-y-4">
      {rules.map((rule) => {
        const isOpen = openId === rule.id;
        return (
          <div 
            key={rule.id} 
            className={`group border transition-all duration-500 ease-in-out bg-white ${
              isOpen 
                ? 'border-[var(--color-naaya-terracotta)]/30 shadow-xl shadow-[var(--color-naaya-terracotta)]/5 -translate-y-1' 
                : 'border-[#1a281f]/10 hover:border-[#1a281f]/20 hover:shadow-lg hover:shadow-[#1a281f]/5'
            }`}
            style={{ borderRadius: "16px" }}
          >
            <button
              onClick={() => toggleRule(rule.id)}
              className="w-full flex items-center justify-between p-7 text-left transition-colors cursor-pointer outline-none"
              aria-expanded={isOpen}
            >
              <h3 className={`font-['Quicksand'] font-bold text-xl md:text-2xl tracking-tight transition-all duration-300 ${
                isOpen ? 'text-[var(--color-naaya-terracotta)]' : 'text-[#1a281f]'
              }`}>
                {rule.title}
              </h3>
              <div className={`flex-shrink-0 ml-4 p-2.5 rounded-full transition-all duration-500 ${
                isOpen 
                  ? 'bg-[var(--color-naaya-terracotta)] text-white rotate-180 scale-110 shadow-lg shadow-[var(--color-naaya-terracotta)]/30' 
                  : 'bg-[#1a281f]/5 text-[#1a281f] group-hover:bg-[#1a281f]/10'
              }`}>
                <ChevronDown size={22} strokeWidth={2.5} />
              </div>
            </button>
            
            <div 
              className={`transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden ${
                isOpen ? 'max-h-[1200px] opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="px-7 pb-8">
                <div className="h-px w-full bg-gradient-to-right from-transparent via-[#1a281f]/5 to-transparent mb-6" />
                <div 
                  className="font-['Spline_Sans'] text-base md:text-lg text-[#1a281f] leading-relaxed rules-content prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: rule.content }} 
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
