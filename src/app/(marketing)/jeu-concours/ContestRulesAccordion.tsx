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
      {rules.map((rule) => (
        <div 
          key={rule.id} 
          className="border border-[#1a281f]/10 overflow-hidden transition-all duration-300"
          style={{ borderRadius: "12px" }}
        >
          <button
            onClick={() => toggleRule(rule.id)}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-[#1a281f]/5 transition-colors group"
            aria-expanded={openId === rule.id}
          >
            <h3 className={`font-['Quicksand'] font-bold text-lg md:text-xl transition-colors ${openId === rule.id ? 'text-[var(--color-naaya-terracotta)]' : 'text-[#1a281f]'}`}>
              {rule.title}
            </h3>
            <div className={`p-2 rounded-full transition-transform duration-300 ${openId === rule.id ? 'bg-[var(--color-naaya-terracotta)] text-white rotate-180' : 'bg-[#1a281f]/5 text-[#1a281f]'}`}>
              <ChevronDown size={20} strokeWidth={2.5} />
            </div>
          </button>
          
          <div 
            className={`transition-all duration-300 ease-in-out ${
              openId === rule.id ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            <div className="p-6 pt-0 border-t border-[#1a281f]/5">
              <div 
                className="font-['Spline_Sans'] text-base text-[#1a281f] leading-relaxed rules-content prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: rule.content }} 
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
