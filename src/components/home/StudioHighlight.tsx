"use client";

import React from 'react';
import Link from 'next/link';
import { Sparkles, Wand2, BookOpen, ArrowRight, HeartHandshake, PackageCheck } from 'lucide-react';
import { trackStudioCtaClicked } from '@/lib/analytics';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

export default function StudioHighlight() {
    const handleCtaClick = () => {
        trackStudioCtaClicked('home_page');
    };

    return (
        <section className="py-16 md:py-24 bg-naaya-cream border-b border-naaya-border overflow-hidden relative">
            {/* Décoration douce d'arrière-plan */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-naaya-coral-200/25 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-naaya-yellow/40 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
                {/* ── En-tête de section ── */}
                <div className="text-center max-w-3xl mx-auto mb-14 md:mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-naaya-coral-100 border border-naaya-coral-200 text-naaya-coral-900 text-xs md:text-sm font-bold uppercase tracking-wider mb-4 font-body">
                        <Sparkles className="w-4 h-4 text-naaya-coral-700" />
                        <span>Le studio naaya</span>
                    </div>

                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-naaya-dark tracking-tight leading-tight">
                        Offrez une conteuse unique au monde : <br />
                        <span className="text-naaya-terracotta">personnalisez son premier conte</span>
                    </h2>

                    <p className="mt-4 text-base sm:text-lg text-naaya-dark/80 leading-relaxed max-w-2xl mx-auto font-light sm:font-normal">
                        Le prénom de votre enfant, son univers favori, ses héros... Notre atelier interactif donne vie à une aventure sur-mesure, prête à être écoutée dans sa boîte naaya.
                    </p>
                </div>

                {/* ── Les 3 Étapes Magiques ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 max-w-5xl mx-auto">
                    {/* Étape 1 — Corail */}
                    <div className="bg-white rounded-3xl p-8 border border-naaya-coral-200 shadow-xs flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all">
                        <div>
                            <div className="w-12 h-12 rounded-2xl bg-naaya-coral-100 text-naaya-coral-900 flex items-center justify-center mb-6 font-body font-bold text-lg">
                                1
                            </div>
                            <h3 className="font-heading font-bold text-xl text-naaya-dark mb-2 flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-naaya-coral-700" />
                                <span>Imaginez le héros</span>
                            </h3>
                            <p className="text-sm text-naaya-muted leading-relaxed font-normal">
                                Choisissez le prénom, la tranche d&apos;âge et un univers culturel (Afrique, Caraïbes, Asie, Europe, Océanie...).
                            </p>
                        </div>
                    </div>

                    {/* Étape 2 — Bleu */}
                    <div className="bg-white rounded-3xl p-8 border border-naaya-blue-200 shadow-xs flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all">
                        <div>
                            <div className="w-12 h-12 rounded-2xl bg-naaya-blue-100 text-naaya-blue-900 flex items-center justify-center mb-6 font-body font-bold text-lg">
                                2
                            </div>
                            <h3 className="font-heading font-bold text-xl text-naaya-dark mb-2 flex items-center gap-2">
                                <Wand2 className="w-5 h-5 text-naaya-blue-700" />
                                <span>La plume magique écrit</span>
                            </h3>
                            <p className="text-sm text-naaya-muted leading-relaxed font-normal">
                                Un conte bienveillant et poétique se rédige sous vos yeux. Vous pouvez le retoucher et écouter un extrait audio.
                            </p>
                        </div>
                    </div>

                    {/* Étape 3 — Jaune surlignement (#fbe09f) */}
                    <div className="bg-white rounded-3xl p-8 border border-naaya-yellow-300 shadow-xs flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all">
                        <div>
                            <div className="w-12 h-12 rounded-2xl bg-naaya-yellow text-naaya-dark flex items-center justify-center mb-6 font-body font-bold text-lg">
                                3
                            </div>
                            <h3 className="font-heading font-bold text-xl text-naaya-dark mb-2 flex items-center gap-2">
                                <PackageCheck className="w-5 h-5 text-naaya-yellow-900" />
                                <span>Recevez la boîte prête</span>
                            </h3>
                            <p className="text-sm text-naaya-muted leading-relaxed font-normal">
                                Commandez la conteuse naaya : son histoire personnalisée est directement intégrée dans la boîte, sans aucun surcoût !
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Bannière d'appel à l'action ── */}
                <div className="bg-white rounded-3xl p-8 md:p-10 border border-naaya-border shadow-md max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 text-left">
                        <div className="w-14 h-14 rounded-2xl bg-naaya-coral-100 text-naaya-coral-900 flex-shrink-0 flex items-center justify-center">
                            <Sparkles className="w-7 h-7" />
                        </div>
                        <div>
                            <h4 className="font-heading font-bold text-lg md:text-xl text-naaya-dark">
                                Testez la création d&apos;histoire gratuitement
                            </h4>
                            <p className="text-sm text-naaya-muted mt-0.5 font-normal">
                                Sans inscription préalable : découvrez la magie en moins de 30 secondes.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/studio"
                        onClick={handleCtaClick}
                        className={`w-full sm:w-auto flex-shrink-0 ${HAND_DRAWN_CTA_BASE} gap-2.5 px-8 py-4 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-body font-bold text-base`}
                    >
                        <HandDrawnPillOutline />
                        <span className="relative z-10">Personnaliser une conteuse</span>
                        <ArrowRight className="relative z-10 w-5 h-5" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
