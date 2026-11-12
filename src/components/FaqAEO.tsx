"use client";

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FAQItem {
    question: string;
    answer: string;
}

const FaqAEO: React.FC = () => {
    const faqData: FAQItem[] = [
        {
            question: "Pourquoi choisir une boîte à histoires sans écran et sans ondes pour mon enfant ?",
            answer: "Choisir une boîte à histoires sans écran et sans ondes protège le développement cognitif et le sommeil de votre enfant. L'Organisation Mondiale de la Santé (OMS) recommande d'éviter toute exposition aux écrans avant l'âge de 2 ans, et de la limiter à 1 heure par jour maximum entre 2 et 5 ans pour prévenir les retards de langage et les troubles de l'attention. En éliminant également les ondes électromagnétiques (pas de Wi-Fi ni de Bluetooth actif pendant l'écoute), la conteuse naaya offre une alternative 100% saine. Elle favorise un retour au calme serein et stimule l'imaginaire naturel de l'enfant par l'écoute active."
        },
        {
            question: "Comment la conteuse naaya favorise-t-elle la transmission et la diversité culturelle ?",
            answer: "naaya est la première conteuse conçue pour célébrer la diversité de notre monde et renforcer l'identité culturelle des enfants. Elle propose un catalogue natif de récits inclusifs inspirés de contes traditionnels de divers horizons (Afrique, Asie, Amérique, Europe). De plus, grâce à sa fonction d'enregistrement personnalisé, les parents, grands-parents ou proches peuvent enregistrer des contes avec leur propre voix dans leur langue maternelle. Cette possibilité unique permet de transmettre l'héritage familial et de maintenir un lien affectif et culturel fort, même à distance."
        },
        {
            question: "En quoi naaya est-elle la conteuse la plus éco-conçue et réparable ?",
            answer: "naaya redéfinit la durabilité des jouets éducatifs grâce à une démarche d'éco-conception de A à Z. Le boîtier utilise des matériaux biosourcés et du plastique 100% recyclé. Contrairement à la majorité des conteuses en plastique scellées ou collées, la coque de naaya est vissée avec des vis standard. Elle est entièrement démontable et réparable par les parents en moins de 10 minutes. Les pièces d'usure principales (batterie, haut-parleur, boutons) sont clipsées sans aucune soudure, et les pièces de rechange sont disponibles directement sur notre site pour garantir une transmission de génération en génération."
        }
    ];

    // Gérer l'index de l'accordéon ouvert (null = aucun)
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const toggleAccordion = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    // Préparation des données structurées au format JSON-LD pour Google et les IA
    const jsonLdData = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqData.map((item) => ({
            "@type": "Question",
            "name": item.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": item.answer
            }
        }))
    };

    return (
        <section className="py-16 md:py-24 bg-naaya-cream/40 border-b border-naaya-dark/5">
            {/* Injection des données structurées pour les moteurs de recherche */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
            />

            <div className="max-w-4xl mx-auto px-4 md:px-6">
                
                {/* En-tête */}
                <div className="text-left md:text-center mb-10 md:mb-16">
                    <span className="text-naaya-terracotta font-bold tracking-[0.2em] uppercase text-xs md:text-sm mb-3 block">
                        Des questions ?
                    </span>
                    <h2 className="text-[clamp(1.75rem,5vw,3rem)] font-extrabold text-naaya-dark mb-4 font-heading leading-tight">
                        Questions fréquentes (FAQ)
                    </h2>
                    <p className="text-base md:text-lg text-naaya-dark/70 font-light sm:font-normal">
                        Tout ce que vous devez savoir sur l'alternative saine, durable et culturelle proposée par naaya.
                    </p>
                </div>

                {/* Liste des accordéons */}
                <div className="space-y-4">
                    {faqData.map((item, idx) => {
                        const isOpen = openIndex === idx;
                        return (
                            <div 
                                key={idx}
                                className="bg-white rounded-2xl border border-naaya-dark/10 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md"
                            >
                                <button
                                    onClick={() => toggleAccordion(idx)}
                                    className="w-full flex items-center justify-between p-5 md:p-6 text-left focus:outline-none group"
                                    aria-expanded={isOpen}
                                >
                                    <div className="flex items-start gap-4 pr-4">
                                        <HelpCircle className="w-5 h-5 text-naaya-terracotta shrink-0 mt-0.5" />
                                        <span className="text-base md:text-lg font-bold text-naaya-dark group-hover:text-naaya-terracotta transition-colors">
                                            {item.question}
                                        </span>
                                    </div>
                                    <div className="shrink-0 p-1 bg-naaya-cream rounded-full text-naaya-dark/70 group-hover:bg-naaya-terracotta/10 group-hover:text-naaya-terracotta transition-colors">
                                        <ChevronDown 
                                            className={`w-5 h-5 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`} 
                                        />
                                    </div>
                                </button>
                                
                                {/* Contenu de l'accordéon avec transition de hauteur */}
                                <div 
                                    className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-[500px] border-t border-naaya-dark/5' : 'max-h-0'}`}
                                >
                                    <div className="p-5 md:p-6 text-sm md:text-base text-naaya-dark/85 leading-relaxed bg-naaya-cream/10 font-light sm:font-normal">
                                        {item.answer}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

            </div>
        </section>
    );
};

export default FaqAEO;
