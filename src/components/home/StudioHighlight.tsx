"use client";

import React from 'react';
import Link from 'next/link';
import { Sparkles, Wand2, BookOpen, ArrowRight, HeartHandshake, PackageCheck } from 'lucide-react';
import { trackStudioCtaClicked } from '@/lib/analytics';

export default function StudioHighlight() {
    const handleCtaClick = () => {
        trackStudioCtaClicked('home_page');
    };

    return (
        <section className="py-16 md:py-24 bg-[#fffce8] border-b border-naaya-dark/5 overflow-hidden relative">
            {/* Décoration douce d'arrière-plan */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-naaya-terracotta/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-naaya-yellow/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
                {/* ── En-tête de section ── */}
                <div className="text-center max-w-3xl mx-auto mb-14 md:mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-naaya-terracotta/10 border border-naaya-terracotta/20 text-naaya-terracotta text-xs md:text-sm font-bold uppercase tracking-wider mb-4 font-quicksand">
                        <Sparkles className="w-4 h-4" />
                        <span>Le studio naaya</span>
                    </div>

                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-quicksand text-naaya-dark tracking-tight leading-tight">
                        Offrez une conteuse unique au monde : <br />
                        <span className="text-naaya-terracotta">personnalisez son premier conte</span>
                    </h2>

                    <p className="mt-4 text-base sm:text-lg text-stone-700 leading-relaxed max-w-2xl mx-auto font-light sm:font-normal">
                        Le prénom de votre enfant, son univers favori, ses héros... Notre atelier interactif donne vie à une aventure sur-mesure, prête à être écoutée dans sa boîte naaya.
                    </p>
                </div>

                {/* ── Les 3 Étapes Magiques ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 max-w-5xl mx-auto">
                    {/* Étape 1 */}
                    <div className="bg-white rounded-3xl p-8 border border-stone-200/70 shadow-xs flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all">
                        <div>
                            <div className="w-12 h-12 rounded-2xl bg-naaya-terracotta/10 text-naaya-terracotta flex items-center justify-center mb-6 font-quicksand font-bold text-lg">
                                1
                            </div>
                            <h3 className="font-quicksand font-bold text-xl text-naaya-dark mb-2 flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-naaya-terracotta" />
                                <span>Imaginez le héros</span>
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed font-light sm:font-normal">
                                Choisissez le prénom, la tranche d&apos;âge et un univers culturel (Afrique, Caraïbes, Asie, Europe, Océanie...).
                            </p>
                        </div>
                    </div>

                    {/* Étape 2 */}
                    <div className="bg-white rounded-3xl p-8 border border-stone-200/70 shadow-xs flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all">
                        <div>
                            <div className="w-12 h-12 rounded-2xl bg-naaya-green/10 text-naaya-green flex items-center justify-center mb-6 font-quicksand font-bold text-lg">
                                2
                            </div>
                            <h3 className="font-quicksand font-bold text-xl text-naaya-dark mb-2 flex items-center gap-2">
                                <Wand2 className="w-5 h-5 text-naaya-green" />
                                <span>La plume magique écrit</span>
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed font-light sm:font-normal">
                                Un conte bienveillant et poétique se rédige sous vos yeux. Vous pouvez le retoucher et écouter un extrait audio.
                            </p>
                        </div>
                    </div>

                    {/* Étape 3 */}
                    <div className="bg-white rounded-3xl p-8 border border-stone-200/70 shadow-xs flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all">
                        <div>
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-6 font-quicksand font-bold text-lg">
                                3
                            </div>
                            <h3 className="font-quicksand font-bold text-xl text-naaya-dark mb-2 flex items-center gap-2">
                                <PackageCheck className="w-5 h-5 text-amber-600" />
                                <span>Recevez la boîte prête</span>
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed font-light sm:font-normal">
                                Commandez la conteuse naaya : son histoire personnalisée est directement intégrée dans la boîte, sans aucun surcoût !
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Bannière d'appel à l'action ── */}
                <div className="bg-white rounded-3xl p-8 md:p-10 border border-stone-200/80 shadow-md max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 text-left">
                        <div className="w-14 h-14 rounded-2xl bg-naaya-terracotta/10 text-naaya-terracotta flex-shrink-0 flex items-center justify-center">
                            <Sparkles className="w-7 h-7" />
                        </div>
                        <div>
                            <h4 className="font-quicksand font-bold text-lg md:text-xl text-naaya-dark">
                                Testez la création d&apos;histoire gratuitement
                            </h4>
                            <p className="text-sm text-stone-600 mt-0.5 font-light">
                                Sans inscription préalable : découvrez la magie en moins de 30 secondes.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/studio"
                        onClick={handleCtaClick}
                        className="w-full sm:w-auto flex-shrink-0 inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-quicksand font-bold rounded-full shadow-lg shadow-naaya-terracotta/25 hover:shadow-xl hover:-translate-y-0.5 transition-all text-base"
                    >
                        <span>Personnaliser une conteuse</span>
                        <ArrowRight className="w-5 h-5" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
