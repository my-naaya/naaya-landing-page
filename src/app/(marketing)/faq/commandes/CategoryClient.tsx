"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

const faqData = [
  {
    question: "Que couvre la garantie ?",
    answer: "Notre garantie couvre tous les défauts de fabrication pendant 5 ans. Au-delà, ou pour les dommages liés à l'usure normale, nous vous accompagnons via nos guides de réparation. Réparer vous-même n'annule jamais votre garantie, au contraire, nous l'encourageons."
  },
  {
    question: "Comment suivre ma commande ?",
    answer: "Dès l'expédition de votre naaya ou de vos pièces détachées, vous recevez un e-mail avec un lien de suivi. Vous pouvez également consulter l'état de votre commande dans votre espace client."
  },
  {
    question: "Quels sont les délais de livraison ?",
    answer: "Pour les produits en stock, la livraison prend généralement 3 à 5 jours ouvrés en France métropolitaine. Pour les pré-commandes, les dates estimées sont indiquées sur la fiche produit."
  }
];

export default function CategoryClient() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="bg-naaya-cream flex flex-col font-sans">
      <main className="flex-grow pt-24 md:pt-32 pb-16">
        <nav className="px-6 mb-8 max-w-3xl mx-auto">
          <Link href="/faq" className="inline-flex items-center text-naaya-terracotta font-bold hover:underline gap-1 group">
            <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            Retour à l'aide
          </Link>
        </nav>

        <section className="px-6 mb-12 text-center max-w-4xl mx-auto">
          <h1 className="mb-4 font-heading font-bold text-naaya-dark text-4xl md:text-5xl">
            Commandes & Retours
          </h1>
          <p className="text-lg md:text-xl text-naaya-dark/70 max-w-2xl mx-auto font-medium leading-relaxed">
            Suivi, garantie et gestion de vos achats naaya.
          </p>
        </section>

        <section className="px-6 max-w-3xl mx-auto">
          <div className="space-y-4">
            {faqData.map((item, index) => (
              <div key={index} className="border border-naaya-dark/10 rounded-2xl bg-white overflow-hidden shadow-sm hover:border-naaya-terracotta/20 transition-colors">
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-naaya-cream/20 transition-colors group outline-none"
                >
                  <span className="font-heading font-bold text-naaya-dark pr-4 text-base md:text-lg">{item.question}</span>
                  <div className="flex-shrink-0 ml-2">
                    {openIndex === index ? <ChevronUp className="w-5 h-5 text-naaya-terracotta" /> : <ChevronDown className="w-5 h-5 text-naaya-dark/40 group-hover:text-naaya-terracotta transition-colors" />}
                  </div>
                </button>
                <div className={cn("grid transition-all duration-300 ease-in-out", openIndex === index ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                  <div className="overflow-hidden">
                    <div className="p-6 pt-0 border-t border-naaya-dark/5 text-naaya-dark/80 font-medium leading-relaxed text-base md:text-lg">
                      {item.answer}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-24 px-6 max-w-4xl mx-auto text-center">
          <div className="bg-naaya-green rounded-[2.5rem] p-10 md:p-16 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-naaya-terracotta/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
            <div className="relative z-10">
              <div className="inline-flex p-4 bg-white/10 rounded-2xl mb-6">
                <MessageCircle className="w-8 h-8 text-naaya-yellow" />
              </div>
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6 text-white">Une question sur votre colis ?</h2>
              <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
                Notre équipe logistique est là pour vous répondre.
              </p>
              <Button className="bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white rounded-full px-8 py-7 h-auto text-lg font-bold shadow-lg" asChild>
                <a href="mailto:contact@my-naaya.com">Contactez le support naaya</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
