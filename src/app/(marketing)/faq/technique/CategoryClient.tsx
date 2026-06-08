"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

const faqData = [
  {
    question: "Comment commander une pièce détachée ?",
    answer: "Vous pouvez identifier la pièce exacte nécessaire via nos schémas interactifs dans la section \"Technique\". Une fois identifiée, cliquez simplement sur la pièce pour l'ajouter à votre panier. Nous garantissons la disponibilité des pièces pendant 10 ans."
  },
  {
    question: "Ai-je besoin d'outils spécifiques pour réparer ?",
    answer: "Nos produits sont conçus pour être réparés avec des outils standards (tournevis cruciforme, clé Allen). Si une opération nécessite un outil spécifique, nous le prêtons gratuitement lors de l'achat de la pièce de rechange. L'autonomie ne devrait pas être un luxe."
  },
  {
    question: "Où trouver les schémas de montage de mon produit ?",
    answer: "Chaque produit naaya est accompagné d'un QR code unique situé sous sa base. En le scannant, vous accédez directement aux plans de montage et de démontage spécifiques à votre modèle."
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
            Support Technique
          </h1>
          <p className="text-lg md:text-xl text-naaya-dark/70 max-w-2xl mx-auto font-medium leading-relaxed">
            Tutoriels de réparation, schémas et conseils pour faire durer votre naaya.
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
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6 text-white">Besoin d'un guide ?</h2>
              <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
                Nos experts sont à votre disposition pour vous aider dans vos réparations.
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
