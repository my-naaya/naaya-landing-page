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
    question: "Comment redonner vie à mon naaya avec une pièce détachée ?",
    answer: "C'est tout simple ! Grâce à nos schémas interactifs, identifiez la pièce exacte dont vous avez besoin. En un clic, elle rejoint votre panier. Nous nous engageons à ce que chaque composant reste disponible pendant 10 ans : soigner plutôt que jeter, c'est ça l'esprit naaya."
  },
  {
    question: "Faut-il être expert pour réparer son objet ?",
    answer: "Pas du tout ! Nos produits sont pensés pour être démontés et réparés avec les outils que vous avez déjà dans vos tiroirs (tournevis, clé Allen). Si une opération nécessite un outil particulier, nous vous le prêtons gratuitement. Réparer est un jeu d'enfant, et c'est aussi une belle leçon de transmission pour les plus petits."
  },
  {
    question: "Où trouver les secrets de montage (schémas) de mon produit ?",
    answer: "Chaque compagnon naaya cache un petit secret : un QR code unique sous sa base. En le scannant, vous accédez directement aux plans de montage et de démontage. C'est votre guide personnel pour explorer l'intérieur de cet objet éco-conçu."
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
              { label: 'Réparer & transmettre' },
            ]}
          />
          <Link href="/faq" className="inline-flex items-center text-naaya-terracotta font-bold hover:underline gap-1 group text-sm">
            <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Retour à l'aide
          </Link>
        </nav>

        <section className="px-6 mb-12 text-center max-w-4xl mx-auto">
          <h1 className="mb-4 font-heading font-bold text-naaya-dark text-4xl md:text-5xl">
            Réparer & transmettre
          </h1>
          <p className="text-lg md:text-xl text-naaya-dark/70 max-w-2xl mx-auto font-medium leading-relaxed">
            Parce qu'un bel objet mérite de durer toujours, découvrez nos guides pour soigner et entretenir votre naaya.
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
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6 text-white">Besoin d'un coup de main ?</h2>
              <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
                Notre équipe technique, passionnée par le bel ouvrage, est prête à vous guider pas à pas dans votre réparation.
              </p>
              <a
                href="mailto:contact@my-naaya.com"
                className={`${HAND_DRAWN_CTA_BASE} bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white px-8 py-4 text-lg font-bold`}
              >
                <HandDrawnPillOutline strokeColor="#fffce8" />
                <span className="relative z-10">Contactez l&apos;atelier naaya</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
