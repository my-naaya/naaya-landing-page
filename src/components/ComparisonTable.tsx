"use client";

import React, { useState } from 'react';
import { 
    Moon, 
    Sparkles, 
    Users, 
    Globe2, 
    Wrench, 
    ShieldCheck, 
    HeartHandshake,
    Check, 
    X, 
    ShieldAlert,
    ChevronDown,
    ChevronUp,
    Leaf,
    WifiOff
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   1. DONNÉES DU COMPARATIF ÉMOTIONNEL (Proposition sensible)
   ───────────────────────────────────────────────────────────── */
interface ComparisonPoint {
    theme: string;
    screenTitle: string;
    screenDesc: string;
    naayaTitle: string;
    naayaDesc: string;
    icon: React.ComponentType<{ className?: string }>;
}

const comparisonPoints: ComparisonPoint[] = [
    {
        theme: "Au moment du coucher",
        screenTitle: "Excitation & sommeil agité",
        screenDesc: "La lumière bleue perturbe la sécrétion de mélatonine, retarde l'endormissement et génère souvent des crises à l'extinction.",
        naayaTitle: "Rituel apaisant & sommeil serein",
        naayaDesc: "La voix douce d'un conteur et les ambiances sonores feutrées bercent l'enfant sans aucune lumière intrusive.",
        icon: Moon,
    },
    {
        theme: "Imaginaire & attention",
        screenTitle: "Surstimulation passive",
        screenDesc: "L'enfant subit un flot rapide d'images imposées, limitant sa propre capacité à inventer et à se concentrer.",
        naayaTitle: "Créativité décuplée & écoute active",
        naayaDesc: "Privé d'écran, l'enfant visualise ses propres décors dans sa tête. Il enrichit son vocabulaire et son imagination.",
        icon: Sparkles,
    },
    {
        theme: "Moments en famille",
        screenTitle: "Bulle d'isolement individuel",
        screenDesc: "Les yeux rivés sur la dalle lumineuse, l'interaction avec les parents et les frères et sœurs est coupée.",
        naayaTitle: "Partage complice & dialogue",
        naayaDesc: "L'audio rassemble. On écoute ensemble dans le salon, en voiture ou au lit, créant des souvenirs précieux.",
        icon: Users,
    },
    {
        theme: "Récits & diversité culturelle",
        screenTitle: "Algorithmes mondialisés",
        screenDesc: "Des contenus répétitifs standardisés, souvent déconnectés des racines et des réalités des familles d'aujourd'hui.",
        naayaTitle: "Trésors du monde & transmission",
        naayaDesc: "Des contes traditionnels inspirants célébrant l'Afrique, les Caraïbes, l'Asie, l'Europe et l'Océanie avec fierté.",
        icon: Globe2,
    },
    {
        theme: "Durabilité & santé",
        screenTitle: "Plastique collé & onde permanente",
        screenDesc: "Appareils fragiles, émetteurs d'ondes réguliers, composants scellés impossibles à réparer soi-même.",
        naayaTitle: "Éco-conçue, 0 onde & 100% réparable",
        naayaDesc: "Une boîte en plastique recyclé et biosourcé, sans composant soudé. Chaque pièce se remplace en 10 minutes à la maison.",
        icon: Wrench,
    },
];

/* ─────────────────────────────────────────────────────────────
   2. DONNÉES DU TABLEAU TECHNIQUE & CONCURRENTIEL
   ───────────────────────────────────────────────────────────── */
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

const tableData: ComparisonRow[] = [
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
        description: "Utilisation de matières biosourcées et de plastiques 100% recyclés.",
        naayaValue: "Biosourcé & plastique 100% recyclé",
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

const ComparisonTable: React.FC = () => {
    // État pour déplier / replier le tableau technique sur mobile & desktop
    const [isTableExpanded, setIsTableExpanded] = useState<boolean>(true);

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
        <section id="comparison" className="py-16 md:py-24 bg-gradient-to-b from-white via-naaya-cream/20 to-white border-b border-naaya-dark/5">
            <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-16 md:space-y-24">
                
                {/* ══════════════════════════════════════════════════════════════════
                   BLOC 1 : PROPOSITION SENSIBLE & POÉTIQUE (Écran vs naaya)
                   ══════════════════════════════════════════════════════════════════ */}
                <div>
                    {/* En-tête de section sensible */}
                    <div className="text-left md:text-center max-w-3xl md:mx-auto mb-10 md:mb-14">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-naaya-terracotta/10 border border-naaya-terracotta/20 text-naaya-terracotta text-xs md:text-sm font-bold uppercase tracking-wider mb-4 font-heading">
                            <HeartHandshake className="w-4 h-4" />
                            <span>Acte 3 · L&apos;Objet Vivant & Éco-conçu</span>
                        </div>
                        <h2 className="text-[clamp(1.85rem,5vw,3rem)] font-extrabold text-naaya-dark leading-tight mb-4 font-heading">
                            Un moment avec écran versus <br className="hidden sm:inline" />
                            <span className="text-naaya-terracotta">un voyage avec naaya</span>
                        </h2>
                        <p className="text-base sm:text-lg text-naaya-dark/80 leading-relaxed font-light sm:font-normal">
                            Pourquoi les parents engagés choisissent de remplacer l&apos;agitation des écrans par un éveil sensoriel, calme et réparable.
                        </p>
                    </div>

                    {/* Les 3 Piliers de l'Objet Éco-conçu */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-12 max-w-4xl mx-auto">
                        <div className="p-4 md:p-5 rounded-2xl bg-white border border-naaya-dark/10 shadow-xs flex items-center gap-3.5">
                            <div className="w-10 h-10 rounded-xl bg-naaya-terracotta/10 flex items-center justify-center text-naaya-terracotta shrink-0">
                                <Leaf className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <span className="text-xs font-semibold uppercase tracking-wider text-naaya-dark/60 block font-heading">Matières</span>
                                <p className="text-sm font-bold text-naaya-dark">100% biosourcé & recyclé</p>
                            </div>
                        </div>

                        <div className="p-4 md:p-5 rounded-2xl bg-white border border-naaya-dark/10 shadow-xs flex items-center gap-3.5">
                            <div className="w-10 h-10 rounded-xl bg-naaya-green/10 flex items-center justify-center text-naaya-green shrink-0">
                                <Wrench className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <span className="text-xs font-semibold uppercase tracking-wider text-naaya-dark/60 block font-heading">Réparabilité</span>
                                <p className="text-sm font-bold text-naaya-dark">Démontable en 10 min</p>
                            </div>
                        </div>

                        <div className="p-4 md:p-5 rounded-2xl bg-white border border-naaya-dark/10 shadow-xs flex items-center gap-3.5">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0">
                                <WifiOff className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <span className="text-xs font-semibold uppercase tracking-wider text-naaya-dark/60 block font-heading">Ondes</span>
                                <p className="text-sm font-bold text-naaya-dark">0 onde & 0 écran</p>
                            </div>
                        </div>
                    </div>

                    {/* Comparaison en 2 univers côte à côte */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10">
                        
                        {/* Univers 1 : Face à un écran */}
                        <div className="bg-stone-50/80 rounded-3xl p-6 sm:p-8 md:p-10 border border-stone-200/90 flex flex-col justify-between shadow-xs">
                            <div>
                                <div className="flex items-center justify-between pb-6 mb-8 border-b border-stone-200">
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-stone-500 font-heading">
                                            L&apos;alternative conventionnelle
                                        </span>
                                        <h3 className="text-2xl font-extrabold text-stone-700 font-heading mt-1">
                                            Face à un écran
                                        </h3>
                                    </div>
                                    <div className="w-12 h-12 rounded-2xl bg-stone-200/70 flex items-center justify-center text-stone-600 font-bold text-xl">
                                        📱
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    {comparisonPoints.map((item, idx) => {
                                        const Icon = item.icon;
                                        return (
                                            <div key={idx} className="flex items-start gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-stone-200/80 flex items-center justify-center flex-shrink-0 text-stone-600 mt-0.5">
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <span className="text-xs font-bold text-stone-400 uppercase tracking-wider block font-heading">
                                                        {item.theme}
                                                    </span>
                                                    <h4 className="text-base font-bold text-stone-700 mt-0.5">
                                                        {item.screenTitle}
                                                    </h4>
                                                    <p className="text-sm text-stone-600 leading-relaxed mt-1 font-light sm:font-normal">
                                                        {item.screenDesc}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-stone-200 text-xs text-stone-500 text-center font-light">
                                Une consommation d&apos;images imposée et difficile à canaliser au quotidien.
                            </div>
                        </div>

                        {/* Univers 2 : Avec la conteuse naaya */}
                        <div className="bg-[#fffdf2] rounded-3xl p-6 sm:p-8 md:p-10 border-2 border-naaya-terracotta/30 shadow-xl shadow-naaya-terracotta/5 flex flex-col justify-between relative overflow-hidden">
                            <div className="absolute top-0 right-0 bg-naaya-terracotta text-white text-xs font-bold font-heading px-4 py-1.5 rounded-bl-2xl shadow-sm uppercase tracking-wider">
                                ✨ L&apos;expérience naaya
                            </div>

                            <div>
                                <div className="flex items-center justify-between pb-6 mb-8 border-b border-naaya-terracotta/15">
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-naaya-terracotta font-heading">
                                            La boîte à histoires sans écran
                                        </span>
                                        <h3 className="text-2xl font-extrabold text-naaya-dark font-heading mt-1">
                                            Avec naaya
                                        </h3>
                                    </div>
                                    <div className="w-12 h-12 rounded-2xl bg-naaya-terracotta/10 flex items-center justify-center text-naaya-terracotta font-bold text-xl">
                                        📻
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    {comparisonPoints.map((item, idx) => {
                                        const Icon = item.icon;
                                        return (
                                            <div key={idx} className="flex items-start gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-naaya-terracotta/10 flex items-center justify-center flex-shrink-0 text-naaya-terracotta mt-0.5">
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <span className="text-xs font-bold text-naaya-terracotta uppercase tracking-wider block font-heading">
                                                        {item.theme}
                                                    </span>
                                                    <h4 className="text-base font-bold text-naaya-dark mt-0.5">
                                                        {item.naayaTitle}
                                                    </h4>
                                                    <p className="text-sm text-naaya-dark/80 leading-relaxed mt-1">
                                                        {item.naayaDesc}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-naaya-terracotta/15 flex items-center justify-center gap-2 text-xs font-bold text-naaya-green">
                                <ShieldCheck className="w-4 h-4 text-naaya-terracotta" />
                                <span>0 onde · 0 écran · Éco-conçu & biosourcé · Réparable pour toujours</span>
                            </div>
                        </div>

                    </div>
                </div>

                {/* ══════════════════════════════════════════════════════════════════
                   BLOC 2 : LE TABLEAU COMPARATIF TECHNIQUE (Placé en dessous)
                   ══════════════════════════════════════════════════════════════════ */}
                <div className="pt-6 border-t border-naaya-dark/10">
                    
                    {/* Bouton de contrôle pour afficher / masquer le tableau technique */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                        <div>
                            <span className="text-naaya-terracotta font-bold tracking-[0.2em] uppercase text-xs md:text-sm block font-heading">
                                Données techniques détaillées
                            </span>
                            <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-naaya-dark font-heading mt-1">
                                Comment se situe <span className="text-naaya-terracotta">naaya</span> face aux autres conteuses ?
                            </h3>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsTableExpanded(!isTableExpanded)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-naaya-cream border border-naaya-dark/15 text-xs sm:text-sm font-bold text-naaya-dark hover:border-naaya-terracotta transition-colors shrink-0"
                            aria-expanded={isTableExpanded}
                        >
                            <span>{isTableExpanded ? "Masquer le tableau" : "Afficher les 7 critères"}</span>
                            {isTableExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                    </div>

                    {isTableExpanded && (
                        <div className="animate-fade-in">
                            {/* Indication visuelle de défilement pour mobile */}
                            <div className="md:hidden flex items-center justify-end gap-1.5 text-xs font-semibold text-naaya-terracotta mb-2">
                                <span>👉 Glisser pour comparer</span>
                            </div>

                            {/* Conteneur du tableau avec scroll horizontal sur mobile */}
                            <div className="w-full overflow-x-auto rounded-2xl border border-naaya-dark/10 shadow-lg bg-white">
                                <table className="w-full text-left border-collapse min-w-[800px]">
                                    <thead>
                                        <tr className="bg-naaya-cream border-b border-naaya-dark/10 text-naaya-dark">
                                            <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-bold w-1/4">Critères de choix</th>
                                            <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-extrabold text-center bg-naaya-terracotta/5 w-1/5 text-naaya-terracotta relative">
                                                naaya
                                                <span className="absolute top-1.5 right-2 bg-naaya-terracotta text-white text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                                    Unique
                                                </span>
                                            </th>
                                            <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-medium text-center text-naaya-dark/60 w-1/6">Conteuse Leader A</th>
                                            <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-medium text-center text-naaya-dark/60 w-1/6">Conteuse Leader B</th>
                                            <th className="pt-7 pb-4 px-4 md:pt-9 md:pb-6 md:px-6 text-sm md:text-base font-medium text-center text-naaya-dark/60 w-1/6">Conteuse Leader C</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-naaya-dark/5 text-naaya-dark">
                                        {tableData.map((row, idx) => (
                                            <tr key={idx} className="hover:bg-naaya-cream/20 transition-colors">
                                                <td className="p-4 md:p-6">
                                                    <div className="font-bold text-sm md:text-base text-naaya-dark">{row.criterion}</div>
                                                    <div className="text-xs text-naaya-dark/60 mt-1 max-w-xs font-light">{row.description}</div>
                                                </td>
                                                
                                                <td className="p-4 md:p-6 bg-naaya-terracotta/[0.02] text-center font-bold text-sm md:text-base border-x border-naaya-terracotta/10">
                                                    <div className="flex flex-col items-center justify-center gap-2">
                                                        {renderIcon(row.naayaPass)}
                                                        <span className="text-naaya-dark font-extrabold">{row.naayaValue}</span>
                                                    </div>
                                                </td>
                                                
                                                <td className="p-4 md:p-6 text-center text-xs md:text-sm text-naaya-dark/70 font-light sm:font-normal">
                                                    <div className="flex flex-col items-center justify-center gap-2">
                                                        {renderIcon(row.competitorAPass)}
                                                        <span>{row.competitorA}</span>
                                                    </div>
                                                </td>
                                                
                                                <td className="p-4 md:p-6 text-center text-xs md:text-sm text-naaya-dark/70 font-light sm:font-normal">
                                                    <div className="flex flex-col items-center justify-center gap-2">
                                                        {renderIcon(row.competitorBPass)}
                                                        <span>{row.competitorB}</span>
                                                    </div>
                                                </td>
                                                
                                                <td className="p-4 md:p-6 text-center text-xs md:text-sm text-naaya-dark/70 font-light sm:font-normal">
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
                            <div className="mt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-naaya-dark/60 bg-naaya-cream/40 p-4 rounded-xl border border-naaya-dark/5 font-light">
                                <div className="flex items-center gap-2">
                                    <ShieldAlert className="w-4 h-4 text-naaya-terracotta shrink-0" />
                                    <span>Ce tableau s&apos;appuie sur les fiches techniques publiques et les critères d&apos;éco-conception disponibles en 2026.</span>
                                </div>
                                <div className="flex gap-4 shrink-0">
                                    <span className="flex items-center gap-1"><Check className="w-4 h-4 text-emerald-600" /> Avantageux</span>
                                    <span className="flex items-center gap-1"><Sparkles className="w-4 h-4 text-amber-600" /> Partiel / Standard</span>
                                    <span className="flex items-center gap-1"><X className="w-4 h-4 text-rose-600" /> Manquant / Non-durable</span>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

            </div>
        </section>
    );
};

export default ComparisonTable;
