'use client';

// =============================================
// AbonnementContent — Page de tarification
// =============================================
import { useState } from 'react';
// Remplacement des Material Icons par Lucide React
import { Star, BookOpen, Crown, ShoppingBag, CheckCircle } from 'lucide-react';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

export default function AbonnementContent() {
    const [isAnnual, setIsAnnual] = useState(false);

    return (
        <div className="bg-naaya-cream text-naaya-green min-h-screen">

            {/* HERO */}
            <section className="pt-8 md:pt-12 pb-8 lg:pb-12 text-center">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <span className="inline-flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider mb-4">
                        {/* Icône étoile */}
                        <Star className="w-4 h-4" />
                        Nos formules
                    </span>
                    <h1 className="text-4xl lg:text-5xl xl:text-6xl font-heading font-bold text-naaya-green leading-tight mb-6">
                        Choisissez la formule qui vous ressemble
                    </h1>
                    <p className="text-base md:text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                        Des histoires audio originales pour éveiller l&apos;imaginaire de vos enfants, sans écran et sans onde.
                    </p>
                </div>
            </section>

            {/* TOGGLE Mensuel / Annuel */}
            <section className="pb-12 lg:pb-16">
                <div className="flex items-center justify-center gap-4">
                    <span className={`text-sm font-semibold transition-colors ${!isAnnual ? 'text-naaya-green' : 'text-gray-400'}`}>
                        Paiement mensuel
                    </span>
                    <button
                        onClick={() => setIsAnnual(!isAnnual)}
                        className={`relative w-14 h-7 rounded-full transition-colors duration-300 cursor-pointer ${isAnnual ? 'bg-primary' : 'bg-gray-300'}`}
                        aria-label="Basculer entre paiement mensuel et annuel"
                    >
                        <div className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${isAnnual ? 'translate-x-7' : 'translate-x-0'}`} />
                    </button>
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold transition-colors ${isAnnual ? 'text-naaya-green' : 'text-gray-400'}`}>
                            Paiement annuel
                        </span>
                        <span className="bg-primary/10 text-primary text-xs font-bold px-2.5 py-1 rounded-full">−10%</span>
                    </div>
                </div>
            </section>

            {/* CARTES */}
            <section className="pb-20 lg:pb-28">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch">

                        {/* Carte 1 : naaya+ */}
                        <div className="bg-white rounded-2xl p-8 lg:p-10 shadow-sm border border-gray-100 flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="mb-8">
                                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-4">
                                    {/* Icône catalogue d'histoires */}
                                    <BookOpen className="w-6 h-6" />
                                </div>
                                <h2 className="text-2xl font-heading font-bold text-naaya-green mb-2">Abonnement naaya+</h2>
                                <p className="text-sm text-gray-500 leading-relaxed">L&apos;essentiel pour découvrir naaya</p>
                            </div>
                            <div className="mb-8">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-bold text-naaya-green">{isAnnual ? '119' : '10,99'}</span>
                                    <span className="text-lg text-gray-500">€{isAnnual ? ' /an' : ' /mois'}</span>
                                </div>
                                {isAnnual && (
                                    <p className="text-xs text-primary mt-1 font-medium">soit 9,92€/mois — vous économisez 12,88€</p>
                                )}
                            </div>
                            <ul className="space-y-4 mb-10 flex-1">
                                {['Accès illimité au catalogue complet', '1 histoire personnalisée offerte chaque mois', 'Assurance incluse'].map((item) => (
                                    <li key={item} className="flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                                        <span className="text-base md:text-lg leading-relaxed">{item}</span>
                                    </li>
                                ))}
                            </ul>
                            <button className={`w-full py-4 ${HAND_DRAWN_CTA_BASE} bg-white text-naaya-green font-semibold text-lg hover:bg-naaya-green hover:text-white cursor-pointer`}>
                                <HandDrawnPillOutline />
                                <span className="relative z-10">Je m&apos;abonne</span>
                            </button>
                        </div>

                        {/* Carte 2 : naaya premium (mise en avant) */}
                        <div className="bg-naaya-green rounded-2xl p-8 lg:p-10 shadow-xl border-2 border-naaya-green flex flex-col relative overflow-hidden md:-mt-4 md:mb-[-16px] hover:shadow-2xl transition-all duration-300">
                            <div className="absolute top-0 right-0 bg-naaya-yellow text-naaya-green text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-bl-xl">
                                Le plus populaire
                            </div>
                            <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-white/5 rounded-full pointer-events-none" />
                            <div className="mb-8 relative z-10">
                                <div className="w-12 h-12 bg-naaya-yellow/20 rounded-xl flex items-center justify-center text-naaya-yellow mb-4">
                                    {/* Icône premium */}
                                    <Crown className="w-6 h-6" />
                                </div>
                                <h2 className="text-2xl font-heading font-bold text-white mb-2">Abonnement naaya premium</h2>
                                <p className="text-sm text-white/70 leading-relaxed">L&apos;expérience complète pour toute la famille</p>
                            </div>
                            <div className="mb-8 relative z-10">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-bold text-white">{isAnnual ? '169' : '16,99'}</span>
                                    <span className="text-lg text-white/70">€{isAnnual ? ' /an' : ' /mois'}</span>
                                </div>
                                {isAnnual && (
                                    <p className="text-xs text-naaya-yellow mt-1 font-medium">soit 14,08€/mois — vous économisez 34,88€</p>
                                )}
                            </div>
                            <ul className="space-y-4 mb-10 flex-1 relative z-10">
                                {['Abonnement naaya+ inclus', 'Boîte naaya offerte', 'Histoires personnalisées illimitées', 'Assurance incluse'].map((item) => (
                                    <li key={item} className="flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-naaya-yellow mt-0.5 shrink-0" />
                                        <span className="text-base md:text-lg text-white leading-relaxed">{item}</span>
                                    </li>
                                ))}
                            </ul>
                            <button className={`w-full py-4 ${HAND_DRAWN_CTA_BASE} bg-naaya-yellow text-naaya-green font-bold text-lg hover:bg-naaya-yellow/90 cursor-pointer z-10`}>
                                <HandDrawnPillOutline strokeColor="#fffce8" />
                                <span className="relative z-10">Choisir premium</span>
                            </button>
                        </div>

                        {/* Carte 3 : histoire à la carte */}
                        <div className="bg-white rounded-2xl p-8 lg:p-10 shadow-sm border border-gray-100 flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="mb-8">
                                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-4">
                                    {/* Icône boutique à la carte */}
                                    <ShoppingBag className="w-6 h-6" />
                                </div>
                                <h2 className="text-2xl font-heading font-bold text-naaya-green mb-2">Histoire à la carte</h2>
                                <p className="text-sm text-gray-500 leading-relaxed">La liberté totale, sans abonnement</p>
                            </div>
                            <div className="mb-8">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-bold text-naaya-green">5,99</span>
                                    <span className="text-lg text-gray-500">€ /histoire</span>
                                </div>
                                <p className="text-xs text-gray-400 mt-1">Paiement unique, accès permanent</p>
                            </div>
                            <ul className="space-y-4 mb-10 flex-1">
                                {["Achat individuel d'histoires", 'Sans aucun engagement', 'Accès permanent à vos achats'].map((item) => (
                                    <li key={item} className="flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                                        <span className="text-base md:text-lg leading-relaxed">{item}</span>
                                    </li>
                                ))}
                            </ul>
                            <button className={`w-full py-4 ${HAND_DRAWN_CTA_BASE} bg-white text-naaya-green font-semibold text-lg hover:bg-naaya-green hover:text-white cursor-pointer`}>
                                <HandDrawnPillOutline />
                                <span className="relative z-10">Découvrir le catalogue</span>
                            </button>
                        </div>

                    </div>
                </div>
            </section>

        </div>
    );
}
