"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

const faqData = [
  {
    question: "Quelle est la promesse de notre garantie légale de 2 ans ?",
    answer: "Votre tranquillité d'esprit est notre priorité. Notre garantie légale couvre tous les défauts de fabrication et de conformité pendant 2 ans. Et parce que nous prônons la durabilité, sachez que réparer vous-même votre naaya n'annulera jamais votre garantie. Au contraire, nous vous encourageons à prendre soin de ce compagnon d'éveil sans écran."
  },
  {
    question: "Comment suivre le voyage de ma commande ?",
    answer: "Dès que votre naaya ou vos pièces détachées quittent notre atelier français, vous recevez un e-mail rempli de bonnes nouvelles avec un lien de suivi. Vous pouvez aussi suivre chaque étape de son voyage directement dans votre espace client."
  },
  {
    question: "Quand vais-je recevoir mon nouveau compagnon ?",
    answer: "Pour les produits prêts à s'envoler (en stock), la livraison prend généralement 3 à 5 jours ouvrés en France métropolitaine. Pour les pré-commandes, nous indiquons avec soin la date estimée sur la fiche produit : la patience est le début de toutes les aventures !"
  }
];

export default function CategoryClient() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="bg-naaya-cream flex flex-col font-sans">
      <div className="flex-grow pt-8 md:pt-12 pb-16">
        <nav className="px-6 mb-8 max-w-3xl mx-auto space-y-3">
          <Breadcrumb
            items={[
              { label: 'Accueil', href: '/' },
              { label: 'FAQ & Aide', href: '/faq/' },
              { label: 'Votre commande' },
            ]}
          />
          <Link href="/faq" className="inline-flex items-center text-naaya-terracotta font-bold hover:underline gap-1 group text-sm">
            <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Retour à l'aide
          </Link>
        </nav>

        <section className="px-6 mb-12 text-center max-w-4xl mx-auto">
          <h1 className="mb-4 font-heading font-bold text-naaya-dark text-4xl md:text-5xl">
            Votre commande
          </h1>
          <p className="text-lg md:text-xl text-naaya-dark/70 max-w-2xl mx-auto font-medium leading-relaxed">
            Suivez le voyage de vos produits, gérez vos garanties et profitez sereinement de notre fabrication française.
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
                Notre équipe logistique, basée dans notre atelier, suit chaque colis avec attention. Nous sommes là pour vous répondre.
              </p>
              <a
                href="mailto:contact@my-naaya.com"
                className={`${HAND_DRAWN_CTA_BASE} bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white px-8 py-4 text-lg font-bold`}
              >
                <HandDrawnPillOutline strokeColor="#fffce8" />
                <span className="relative z-10">Posez-nous votre question</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
