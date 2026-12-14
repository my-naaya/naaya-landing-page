"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Search, HelpCircle, Wrench, Package, ChevronDown, ChevronUp, MessageCircle, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
import Link from 'next/link';

// Données extraites de Stitch
const faqData = [
  {
    question: "Comment redonner vie à mon naaya avec une pièce détachée ?",
    answer: "C'est tout simple ! Grâce à nos schémas interactifs, identifiez la pièce exacte dont vous avez besoin. En un clic, elle rejoint votre panier. Nous nous engageons à ce que chaque composant reste disponible pendant 10 ans : soigner plutôt que jeter, c'est ça l'esprit naaya.",
    category: "Technique"
  },
  {
    question: "Faut-il être expert pour réparer son objet ?",
    answer: "Pas du tout ! Nos produits sont pensés pour être démontés et réparés avec les outils que vous avez déjà dans vos tiroirs (tournevis, clé Allen). Si une opération nécessite un outil particulier, nous vous le prêtons gratuitement. Réparer est un jeu d'enfant, et c'est aussi une belle leçon de transmission pour les plus petits.",
    category: "Technique"
  },
  {
    question: "Quelle est la promesse de notre garantie légale de 2 ans ?",
    answer: "Votre tranquillité d'esprit est notre priorité. Notre garantie légale couvre tous les défauts de fabrication et de conformité pendant 2 ans. Et parce que nous prônons la durabilité, sachez que réparer vous-même votre naaya n'annulera jamais votre garantie. Au contraire, nous vous encourageons à prendre soin de ce compagnon d'éveil sans écran.",
    category: "Commandes"
  }
];

const categories = [
  {
    id: "utilisation",
    title: "Vivre avec naaya",
    description: "Nos conseils pour un éveil serein, sans écran, et un entretien tout doux au quotidien.",
    icon: HelpCircle
  },
  {
    id: "technique",
    title: "Réparer & transmettre",
    description: "Tutoriels simples et schémas pour offrir une seconde vie à votre objet préféré.",
    icon: Wrench
  },
  {
    id: "commandes",
    title: "Votre commande",
    description: "Suivi de colis, retours et garanties de notre fabrication française.",
    icon: Package
  }
];

export default function FAQClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const filteredFaq = faqData.filter(item => 
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-naaya-cream flex flex-col font-sans">
      
      <div className="flex-grow pt-8 md:pt-12 pb-16">
        {/* Section Héros : Recherche */}
        <section className="px-6 mb-16 text-center max-w-4xl mx-auto">
          <h1 className="mb-6 font-heading font-bold text-naaya-dark text-4xl md:text-5xl">
            Besoin d'un petit coup de pouce ?
          </h1>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-naaya-dark/40 w-5 h-5" />
            <Input 
              type="text" 
              placeholder="Une question sur la réparation, nos histoires..." 
              className="pl-12 h-14 rounded-full bg-white border-naaya-dark/10 shadow-sm focus-visible:ring-naaya-terracotta/20 focus-visible:border-naaya-terracotta transition-all text-base md:text-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </section>

        {/* Section Catégories */}
        <section className="px-6 mb-20 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const cardContent = (
                <Card className="h-full cursor-pointer hover:border-naaya-terracotta/50 transition-all hover:shadow-md border-naaya-dark/5 bg-white group p-6 rounded-2xl">
                  <CardHeader className="flex flex-row items-center gap-4 pb-4 px-0">
                    <div className="p-3 rounded-xl bg-naaya-cream text-naaya-terracotta group-hover:bg-naaya-terracotta group-hover:text-white transition-colors shadow-sm">
                      <cat.icon className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-xl md:text-2xl font-heading font-bold text-naaya-dark">{cat.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-0 flex flex-col justify-between gap-4">
                    <CardDescription className="text-naaya-dark/70 font-medium text-base leading-relaxed">
                      {cat.description}
                    </CardDescription>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-naaya-terracotta group-hover:translate-x-1 transition-transform">
                      <span>Explorer cette rubrique</span>
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </CardContent>
                </Card>
              );

              return (
                <Link href={`/faq/${cat.id}`} key={cat.id} className="block">
                  {cardContent}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Section Accordéon FAQ */}
        <section className="px-6 max-w-3xl mx-auto">
          <h2 className="mb-8 font-heading font-bold text-naaya-dark text-3xl md:text-4xl text-center md:text-left">
            Vos questions les plus douces
          </h2>
          
          <div className="space-y-4">
            {filteredFaq.length > 0 ? (
              filteredFaq.map((item, index) => (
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
              ))
            ) : (
              <div className="text-center py-12 text-naaya-dark/50 italic font-medium">
                Oups, nous n'avons pas trouvé de réponse... Essayez un autre mot-clé ou contactez-nous directement !
              </div>
            )}
          </div>
        </section>

        {/* Section Appel à l'action Contact */}
        <section className="mt-24 px-6 max-w-4xl mx-auto text-center">
          <div className="bg-naaya-green rounded-[2.5rem] p-10 md:p-16 text-white shadow-xl relative overflow-hidden">
            {/* Éléments décoratifs en arrière-plan */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-naaya-terracotta/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-naaya-yellow/10 rounded-full -ml-16 -mb-16 blur-3xl"></div>
            
            <div className="relative z-10">
              <div className="inline-flex p-4 bg-white/10 rounded-2xl mb-6">
                <MessageCircle className="w-8 h-8 text-naaya-yellow" />
              </div>
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6 text-white">On reste à vos côtés</h2>
              <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
                Une hésitation sur la réparation ? Une question sur l'enregistrement des voix de la famille ou nos récits du monde ? Notre équipe vous répond avec le sourire depuis notre atelier français.
              </p>
              <a 
                href="mailto:contact@my-naaya.com"
                className={`${HAND_DRAWN_CTA_BASE} bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white px-8 py-4 text-lg font-bold`}
              >
                <HandDrawnPillOutline strokeColor="#fffce8" />
                <span className="relative z-10">Écrivez-nous un petit mot</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
