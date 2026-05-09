"use client";

import React, { useState } from 'react';
// Remplacement des Material Icons par Lucide React
import { ChevronDown } from 'lucide-react';

interface FAQItem {
    question: string;
    answer: React.ReactNode;
}

const faqs: FAQItem[] = [
    {
        question: "Comment synchroniser ma boîte à histoires ?",
        answer: "Connectez votre boîte à votre réseau Wi-Fi via l'application smartphone, puis appuyez sur le bouton de synchronisation dans l'onglet 'Ma Bibliothèque' de ce tableau de bord. La boîte téléchargera automatiquement vos nouvelles histoires."
    },
    {
        question: "Puis-je changer d'abonnement à tout moment ?",
        answer: "Oui, absolument. Vous pouvez passer d'un plan mensuel à un plan annuel ou résilier votre abonnement directement depuis l'onglet 'Abonnement'. Les changements sont effectifs à la fin de la période en cours."
    },
    {
        question: "Combien d'histoires puis-je télécharger ?",
        answer: "Avec la Boîte à Histoires naaya, vous pouvez stocker jusqu'à 50 heures d'audio. Votre abonnement 'Conteur Illimité' vous donne accès à l'intégralité de notre catalogue, sans limite de téléchargement."
    },
    {
        question: "La boîte ne s'allume plus, que faire ?",
        answer: "Vérifiez que la batterie est chargée en la branchant via le câble USB-C fourni. Si le problème persiste après 30 minutes de charge, contactez notre support technique via le bouton ci-dessous pour un remplacement."
    }
];

export default function FAQAccordion() {
    const [openIndex, setOpenIndex] = useState<number | null>(0); // First item open by default

    const toggleFAQ = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div className="space-y-4">
            {faqs.map((faq, index) => (
                <div
                    key={index}
                    className={`bg-white rounded-xl border transition-all duration-300 overflow-hidden ${openIndex === index ? 'border-primary/20 shadow-md ring-1 ring-primary/5' : 'border-black/5 hover:border-primary/10'}`}
                >
                    <button
                        onClick={() => toggleFAQ(index)}
                        className="w-full flex items-center justify-between p-5 text-left focus:outline-none"
                    >
                        <span className={`font-bold font-quicksand text-lg transition-colors ${openIndex === index ? 'text-primary' : 'text-naaya-dark'}`}>
                            {faq.question}
                        </span>
                        <ChevronDown
                            className={`w-6 h-6 transition-transform duration-300 text-naaya-dark/40 ${openIndex === index ? 'rotate-180 text-primary' : ''}`}
                        />
                    </button>

                    <div
                        className={`transition-all duration-300 ease-in-out overflow-hidden ${openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                    >
                        <div className="p-5 pt-0 text-naaya-dark/70 leading-relaxed border-t border-transparent">
                            {faq.answer}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
