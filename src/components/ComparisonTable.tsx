"use client";

import React from 'react';
import { Check, X, ShieldAlert, Sparkles } from 'lucide-react';

interface ComparisonRow {
    criterion: string;
    description: string;
    naayaValue: string;
    naayaPass: boolean | 'partial';
    competitorA: string;
    competitorAPass: boolean | 'partial';
    competitorB: string;
    competitorBPass: boolean | 'partial';
    competitorC: string;
    competitorCPass: boolean | 'partial';
}

const ComparisonTable: React.FC = () => {
    const data: ComparisonRow[] = [
        {
            criterion: "Diversité culturelle native",
            description: "Histoires inclusives et récits célébrant la richesse des cultures du monde.",
            naayaValue: "Oui (Catalogue natif multiculturel)",
            naayaPass: true,
            competitorA: "Non (Catalogue généraliste occidental)",
            competitorAPass: false,
            competitorB: "Non (Récits sous licence commerciale)",
            competitorBPass: false,
            competitorC: "Non (Histoires classiques uniquement)",
            competitorCPass: false,
        },
        {
            criterion: "Réparabilité par les parents",
            description: "Coque vissée (vis standards), batterie et composants remplaçables sans soudure en 10 min.",
            naayaValue: "Oui (Pièces disponibles, 100% démontable)",
            naayaPass: true,
            competitorA: "Non (Coque clipsée ou collée, non réparable)",
            competitorAPass: false,
            competitorB: "Non (Composants soudés et scellés)",
            competitorBPass: false,
            competitorC: "Non (Assemblage thermo-soudé)",
            competitorCPass: false,
        },
        {
            criterion: "Matériaux éco-conçus",
            description: "Utilisation de bois noble issu de forêts durables et de plastiques recyclés.",
            naayaValue: "Bois certifié FSC & plastique 100% recyclé",
            naayaPass: true,
            competitorA: "Plastique vierge standard",
            competitorAPass: false,
            competitorB: "Plastique vierge et mousse EVA",
            competitorBPass: false,
            competitorC: "Plastique standard et carton",
            competitorCPass: false,
        },
        {
            criterion: "Absence totale d'ondes",
            description: "Aucun émetteur ou récepteur d'ondes actif pendant l'écoute de l'enfant.",
            naayaValue: "Oui (0 onde Wifi / Bluetooth)",
            naayaPass: true,
            competitorA: "Oui (Sans ondes pendant l'écoute)",
            competitorAPass: true,
            competitorB: "Non (Wifi et Bluetooth requis)",
            competitorBPass: false,
            competitorC: "Oui (Sans ondes pendant l'écoute)",
            competitorCPass: true,
        },
        {
            criterion: "Durée de vie estimée",
            description: "Durabilité globale du boîtier et évolutivité des contenus audio.",
            naayaValue: "3 à 7 ans minimum (Évolutive)",
            naayaPass: true,
            competitorA: "3 à 7 ans (Évolutive)",
            competitorAPass: true,
            competitorB: "2 à 5 ans",
            competitorBPass: 'partial',
            competitorC: "2 à 5 ans",
            competitorCPass: 'partial',
        },
        {
            criterion: "Lieu de fabrication",
            description: "Impact carbone lié à la fabrication et à la chaîne d'assemblage.",
            naayaValue: "France / Europe",
            naayaPass: true,
            competitorA: "France / Europe",
            competitorAPass: true,
            competitorB: "Chine / Asie",
            competitorBPass: false,
            competitorC: "Chine / Asie",
            competitorCPass: false,
        },
        {
            criterion: "Mode d'alimentation",
            description: "Type d'alimentation pour faire fonctionner la conteuse.",
            naayaValue: "Batterie rechargeable par câble",
            naayaPass: true,
            competitorA: "Batterie rechargeable par câble",
            competitorAPass: true,
            competitorB: "Batterie rechargeable par câble",
            competitorBPass: true,
            competitorC: "Batterie rechargeable par câble",
            competitorCPass: true,
        }
    ];

    const renderIcon = (status: boolean | 'partial') => {
        if (status === true) {
            return <Check className="w-5 h-5 text-emerald-600 bg-emerald-100 rounded-full p-0.5 shrink-0" aria-label="Validé" />;
        }
        if (status === 'partial') {
            return <Sparkles className="w-5 h-5 text-amber-600 bg-amber-100 rounded-full p-0.5 shrink-0" aria-label="Partiel" />;
        }
        return <X className="w-5 h-5 text-rose-600 bg-rose-100 rounded-full p-0.5 shrink-0" aria-label="Non disponible" />;
    };

    return (
        <section className="py-16 md:py-24 bg-white border-b border-naaya-dark/5">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                
                {/* En-tête de section */}
                <div className="text-left md:text-center mb-12 md:mb-16">
                    <span className="text-naaya-terracotta font-bold tracking-[0.2em] uppercase text-xs md:text-sm mb-3 block">
                        Comparatif d'impact et de qualité
                    </span>
                    <h2 className="text-[clamp(1.75rem,5vw,3rem)] font-extrabold text-naaya-dark mb-4 md:mb-6 font-heading">
                        Comment se situe <span className="text-naaya-terracotta">naaya</span> ?
                    </h2>
                    <p className="text-base md:text-lg text-naaya-dark/80 max-w-2xl md:mx-auto">
                        Découvrez pourquoi naaya se distingue comme l'alternative la plus durable, responsable et inclusive du marché pour l'éveil de votre enfant.
                    </p>
                </div>

                {/* Indication visuelle de défilement pour mobile */}
                <div className="md:hidden flex items-center justify-end gap-1.5 text-xs font-semibold text-naaya-terracotta mb-2">
                    <span>👉 Glisser pour comparer</span>
                </div>

                {/* Conteneur du tableau avec scroll horizontal sur mobile */}
                <div className="w-full overflow-x-auto rounded-2xl border border-naaya-dark/10 shadow-lg">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="bg-naaya-cream border-b border-naaya-dark/10 text-naaya-dark">
                                <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-bold w-1/4">Critères de choix</th>
                                <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-extrabold text-center bg-naaya-terracotta/5 w-1/5 text-naaya-terracotta relative">
                                    naaya
                                    <span className="absolute top-1.5 right-2 bg-naaya-terracotta text-white text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider scale-90">
                                        Unique
                                    </span>
                                </th>
                                <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-medium text-center text-naaya-dark/60 w-1/6">Conteuse Leader A</th>
                                <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-medium text-center text-naaya-dark/60 w-1/6">Conteuse Leader B</th>
                                <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-medium text-center text-naaya-dark/60 w-1/6">Conteuse Leader C</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-naaya-dark/5 text-naaya-dark">
                            {data.map((row, idx) => (
                                <tr key={idx} className="hover:bg-naaya-cream/20 transition-colors">
                                    {/* Critère et description */}
                                    <td className="p-4 md:p-6">
                                        <div className="font-bold text-sm md:text-base text-naaya-dark">{row.criterion}</div>
                                        <div className="text-xs text-naaya-dark/60 mt-1 max-w-xs">{row.description}</div>
                                    </td>
                                    
                                    {/* Valeur naaya (mise en valeur) */}
                                    <td className="p-4 md:p-6 bg-naaya-terracotta/[0.02] text-center font-bold text-sm md:text-base border-x border-naaya-terracotta/10">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            {renderIcon(row.naayaPass)}
                                            <span className="text-naaya-dark font-extrabold">{row.naayaValue}</span>
                                        </div>
                                    </td>
                                    
                                    {/* Valeur Leader A */}
                                    <td className="p-4 md:p-6 text-center text-xs md:text-sm text-naaya-dark/70">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            {renderIcon(row.competitorAPass)}
                                            <span>{row.competitorA}</span>
                                        </div>
                                    </td>
                                    
                                    {/* Valeur Leader B */}
                                    <td className="p-4 md:p-6 text-center text-xs md:text-sm text-naaya-dark/70">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            {renderIcon(row.competitorBPass)}
                                            <span>{row.competitorB}</span>
                                        </div>
                                    </td>
                                    
                                    {/* Valeur Leader C */}
                                    <td className="p-4 md:p-6 text-center text-xs md:text-sm text-naaya-dark/70">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            {renderIcon(row.competitorCPass)}
                                            <span>{row.competitorC}</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Légende et note d'éthique */}
                <div className="mt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-naaya-dark/50 bg-naaya-cream/40 p-4 rounded-xl border border-naaya-dark/5">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-naaya-terracotta" />
                        <span>Ce tableau s'appuie sur les fiches techniques publiques et les critères d'éco-conception disponibles en 2026.</span>
                    </div>
                    <div className="flex gap-4">
                        <span className="flex items-center gap-1"><Check className="w-4 h-4 text-emerald-600" /> Avantageux</span>
                        <span className="flex items-center gap-1"><Sparkles className="w-4 h-4 text-amber-600" /> Partiel / Standard</span>
                        <span className="flex items-center gap-1"><X className="w-4 h-4 text-rose-600" /> Manquant / Non-durable</span>
                    </div>
                </div>

            </div>
        </section>
    );
};

export default ComparisonTable;
