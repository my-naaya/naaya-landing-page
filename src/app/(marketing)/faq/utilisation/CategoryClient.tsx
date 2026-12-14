"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

// Données extraites de Stitch pour la catégorie Utilisation
const faqData = [
  {
    question: "Comment éveiller mon naaya pour la toute première fois ?",
    answer: "C'est un moment magique ! Tournez doucement le gros bouton Terracotta vers la droite. Votre naaya s'éveille avec une petite mélodie et vous invite à choisir votre premier compagnon d'aventure. Un premier pas vers un imaginaire sans limites, et surtout sans écrans."
  },
  {
    question: "Combien de temps dure la magie (batterie) et comment la retrouver ?",
    answer: "La batterie accompagne les rêves de vos enfants pendant environ 8 heures d'écoute continue. Quand elle fatigue, branchez simplement votre naaya avec son joli câble sur un port USB. C'est le moment idéal pour une petite pause calme !"
  },
  {
    question: "Peut-on ajouter les voix de la famille ou de nouvelles histoires ?",
    answer: "Absolument ! C'est ce qui rend naaya si unique. Via votre espace parent, vous pouvez enregistrer les voix de papy, mamie ou les vôtres pour que l'enfant se sente toujours entouré. Vous pouvez aussi enrichir sa bibliothèque avec nos nouveaux packs audio venus des quatre coins du monde."
  }
];

export default function CategoryClient() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="bg-naaya-cream flex flex-col font-sans">
      
      <div className="flex-grow pt-8 md:pt-12 pb-16">
        {/* Fil d'Ariane */}
        <nav className="px-6 mb-8 max-w-3xl mx-auto space-y-3">
          <Breadcrumb
            items={[
              { label: 'Accueil', href: '/' },
              { label: 'FAQ & Aide', href: '/faq/' },
              { label: 'Vivre avec naaya' },
            ]}
          />
          <Link 
            href="/faq" 
            className="inline-flex items-center text-naaya-terracotta font-bold hover:underline gap-1 group text-sm"
          >
            <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Retour à l'aide
          </Link>
        </nav>

        {/* En-tête de catégorie */}
        <section className="px-6 mb-12 text-center max-w-4xl mx-auto">
          <h1 className="mb-4 font-heading font-bold text-naaya-dark text-4xl md:text-5xl">
            Vivre avec naaya
          </h1>
          <p className="text-lg md:text-xl text-naaya-dark/70 max-w-2xl mx-auto font-medium leading-relaxed">
            Découvrez comment prendre soin de votre compagnon, enregistrer vos voix et faire voyager l'imaginaire de vos enfants.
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
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6 text-white">Une petite question ?</h2>
              <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
                Notre équipe est là pour vous accompagner dans chaque étape de l'aventure naaya. N'hésitez pas à nous solliciter !
              </p>
              <a 
                href="mailto:contact@my-naaya.com"
                className={`${HAND_DRAWN_CTA_BASE} bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white px-8 py-4 text-lg font-bold`}
              >
                <HandDrawnPillOutline strokeColor="#fffce8" />
                <span className="relative z-10">Écrivez-nous avec tendresse</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
