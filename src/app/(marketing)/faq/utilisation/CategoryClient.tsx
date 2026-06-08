"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

// Données extraites de Stitch pour la catégorie Utilisation
const faqData = [
  {
    question: "Comment allumer et lancer une histoire pour la première fois ?",
    answer: "Tournez le gros bouton Terracotta vers la droite. Votre naaya s'éveille et vous invite à choisir votre premier compagnon d'aventure."
  },
  {
    question: "Quelle est l'autonomie de la batterie et comment la recharger ?",
    answer: "La batterie offre jusqu'à 8 heures d'écoute continue. Rechargez-la simplement à l'aide du câble fourni sur un port USB adapté."
  },
  {
    question: "Peut-on transférer ou enregistrer de nouvelles histoires ?",
    answer: "Oui ! Via votre espace parent sur le site naaya, vous pouvez enregistrer vos propres récits ou ajouter de nouveaux packs audio."
  }
];

export default function CategoryClient() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="bg-naaya-cream flex flex-col font-sans">
      
      <main className="flex-grow pt-24 md:pt-32 pb-16">
        {/* Fil d'Ariane */}
        <nav className="px-6 mb-8 max-w-3xl mx-auto">
          <Link 
            href="/faq" 
            className="inline-flex items-center text-naaya-terracotta font-bold hover:underline gap-1 group"
          >
            <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            Retour à l'aide
          </Link>
        </nav>

        {/* En-tête de catégorie */}
        <section className="px-6 mb-12 text-center max-w-4xl mx-auto">
          <h1 className="mb-4 font-heading font-bold text-naaya-dark text-4xl md:text-5xl">
            Utilisation de votre naaya
          </h1>
          <p className="text-lg md:text-xl text-naaya-dark/70 max-w-2xl mx-auto font-medium leading-relaxed">
            Tout savoir sur la prise en main, la batterie et l'écoute des histoires.
          </p>
        </section>

        {/* Section Accordéon FAQ */}
        <section className="px-6 max-w-3xl mx-auto">
          <div className="space-y-4">
            {faqData.map((item, index) => (
              <div 
                key={index} 
                className="border border-naaya-dark/10 rounded-2xl bg-white overflow-hidden shadow-sm hover:border-naaya-terracotta/20 transition-colors"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-naaya-cream/20 transition-colors group outline-none"
                  aria-expanded={openIndex === index}
                >
                  <span className="font-heading font-bold text-naaya-dark pr-4 text-base md:text-lg">
                    {item.question}
                  </span>
                  <div className="flex-shrink-0 ml-2">
                    {openIndex === index ? (
                      <ChevronUp className="w-5 h-5 text-naaya-terracotta" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-naaya-dark/40 group-hover:text-naaya-terracotta transition-colors" />
                    )}
                  </div>
                </button>
                
                <div 
                  className={cn(
                    "grid transition-all duration-300 ease-in-out",
                    openIndex === index ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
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

        {/* Section Appel à l'action Contact */}
        <section className="mt-24 px-6 max-w-4xl mx-auto text-center">
          <div className="bg-naaya-green rounded-[2.5rem] p-10 md:p-16 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-naaya-terracotta/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-naaya-yellow/10 rounded-full -ml-16 -mb-16 blur-3xl"></div>
            
            <div className="relative z-10">
              <div className="inline-flex p-4 bg-white/10 rounded-2xl mb-6">
                <MessageCircle className="w-8 h-8 text-naaya-yellow" />
              </div>
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6 text-white">Toujours bloqué ?</h2>
              <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
                Notre équipe technique, basée dans notre atelier, est prête à vous guider pas à pas dans votre réparation.
              </p>
              <Button 
                className="bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white rounded-full px-8 py-7 h-auto text-lg font-bold shadow-lg transition-transform hover:scale-105 active:scale-95"
                asChild
              >
                <a href="mailto:contact@my-naaya.com">Contactez le support naaya</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
