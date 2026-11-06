"use client";

import React from 'react';
import { IconSparkles } from '@/components/Icons';

const BlogNewsletter: React.FC = () => {
    return (
        <section id="newsletter" className="max-w-5xl mx-auto px-4 mb-20 scroll-mt-24">
            <div className="bg-[#f6deae] rounded-2xl p-8 md:p-12 relative overflow-hidden shadow-lg border-2 border-naaya-terracotta/20">
                {/* Decorative Icon */}
                <div className="absolute -top-6 -right-6 text-white/40 transform rotate-12 pointer-events-none">
                    <IconSparkles className="w-48 h-48" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
                    <div className="flex-1 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 bg-white/60 rounded-full px-4 py-1 mb-4 backdrop-blur-sm shadow-sm">
                            <span className="text-xs font-bold uppercase tracking-wide text-naaya-dark font-heading">🔒 Club naaya</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark mb-4 font-heading">Rejoignez l'aventure</h2>
                        <p className="text-base md:text-lg text-naaya-dark/80 font-medium">
                            Recevez nos histoires exclusives, des fiches pédagogiques à imprimer et nos astuces chaque semaine dans votre boîte mail.
                        </p>
                    </div>

                    <div className="w-full md:w-auto min-w-[320px]">
                        <form className="flex flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
                            <label className="sr-only" htmlFor="email-blog">Adresse e-mail</label>
                            <input
                                className="w-full px-6 py-4 rounded-full border-none focus:ring-2 focus:ring-naaya-terracotta shadow-sm text-naaya-dark placeholder:text-naaya-dark/50 bg-white/80 backdrop-blur-sm"
                                id="email-blog"
                                placeholder="Votre adresse e-mail magique"
                                type="email"
                            />
                            <button
                                className="w-full bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white font-bold py-4 rounded-full shadow-md transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 font-heading"
                                type="button"
                            >
                                <span>S'inscrire au Club</span>
                                <span className="text-lg md:text-xl">→</span>
                            </button>
                            <p className="text-xs text-left md:text-center text-naaya-dark/60 mt-1 font-medium">
                                Promis, pas de spam, que de la magie.
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BlogNewsletter;
