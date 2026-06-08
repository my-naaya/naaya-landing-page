"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Search, HelpCircle, Wrench, Package, ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

// Données extraites de Stitch
const faqData = [
  {
    question: "Comment commander une pièce détachée ?",
    answer: "Vous pouvez identifier la pièce exacte nécessaire via nos schémas interactifs dans la section \"Technique\". Une fois identifiée, cliquez simplement sur la pièce pour l'ajouter à votre panier. Nous garantissons la disponibilité des pièces pendant 10 ans.",
    category: "Technique"
  },
  {
    question: "Ai-je besoin d'outils spécifiques pour réparer ?",
    answer: "Nos produits sont conçus pour être réparés avec des outils standards (tournevis cruciforme, clé Allen). Si une opération nécessite un outil spécifique, nous le prêtons gratuitement lors de l'achat de la pièce de rechange. L'autonomie ne devrait pas être un luxe.",
    category: "Technique"
  },
  {
    question: "Que couvre la garantie ?",
    answer: "Notre garantie couvre tous les défauts de fabrication pendant 5 ans. Au-delà, ou pour les dommages liés à l'usure normale, nous vous accompagnons via nos guides de réparation. Réparer vous-même n'annule jamais votre garantie, au contraire, nous l'encourageons.",
    category: "Commandes"
  }
];

const categories = [
  {
    id: "utilisation",
    title: "Utilisation",
    description: "Guides d'entretien et conseils quotidiens.",
    icon: HelpCircle
  },
  {
    id: "technique",
    title: "Technique",
    description: "Tutoriels de réparation et schémas.",
    icon: Wrench
  },
  {
    id: "commandes",
    title: "Commandes",
    description: "Suivi, retours et pièces détachées.",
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
      
      <main className="flex-grow pt-24 md:pt-32 pb-16">
        {/* Section Héros : Recherche */}
        <section className="px-6 mb-16 text-center max-w-4xl mx-auto">
          <h1 className="mb-6 font-heading font-bold text-naaya-dark text-4xl md:text-5xl">
            Comment pouvons-nous aider ?
          </h1>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-naaya-dark/40 w-5 h-5" />
            <Input 
              type="text" 
              placeholder="Rechercher une question, un tutoriel..." 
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
                  <CardContent className="px-0">
                    <CardDescription className="text-naaya-dark/70 font-medium text-base leading-relaxed">
                      {cat.description}
                    </CardDescription>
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
            Questions Fréquentes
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
                Aucun résultat ne correspond à votre recherche.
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
