"use client";

import React from 'react';
import Image from 'next/image';
import { Heart } from 'lucide-react';

const Founder: React.FC = () => {
    return (
        <section className="py-16 md:py-24 bg-gradient-to-b from-[#fffce8] via-white to-[#fffce8] border-b border-naaya-dark/5">
            <div className="max-w-6xl mx-auto px-4 md:px-6">
                
                {/* ── En-tête Acte 4 ── */}
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-naaya-terracotta/10 border border-naaya-terracotta/20 text-naaya-terracotta text-xs md:text-sm font-bold uppercase tracking-wider mb-3 font-heading">
                        <Heart className="w-4 h-4 text-naaya-terracotta" />
                        <span>Acte 4 · L&apos;Héritage Humain</span>
                    </div>
                    <h2 className="text-[clamp(1.75rem,4.5vw,2.75rem)] font-extrabold text-naaya-dark font-heading leading-tight">
                        Une conteuse née d&apos;une <span className="text-naaya-terracotta">histoire vraie</span>
                    </h2>
                </div>

                {/* ── Carte Témoignage Fondateur ── */}
                <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16 bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-14 shadow-xl border border-naaya-dark/10">

                    <div className="w-full md:w-5/12 flex-shrink-0 flex justify-center md:justify-start">
                        <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto rounded-full p-2 border-2 border-dashed border-naaya-terracotta/30">
                            <div className="w-full h-full rounded-full overflow-hidden border-4 border-naaya-cream shadow-xl relative z-10">
                                <Image
                                    src="/assets/christopher-nsiangani.webp"
                                    alt="Christopher Nsiangani, fondateur de naaya, la boîte à histoires multiculturelle"
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 256px, 320px"
                                />
                            </div>
                            <div className="absolute top-0 right-0 -mr-4 -mt-4 w-20 h-20 md:w-24 md:h-24 bg-naaya-yellow/30 rounded-full blur-xl -z-0"></div>
                            <div className="absolute bottom-0 left-0 -ml-4 -mb-4 w-24 h-24 md:w-32 md:h-32 bg-naaya-terracotta/10 rounded-full blur-xl -z-0"></div>
                        </div>
                    </div>

                    <div className="w-full md:w-7/12">
                        <div className="flex flex-col h-full justify-center text-left">
                            <div className="mb-4 md:mb-6">
                                <h3 className="text-xl md:text-2xl font-bold text-naaya-dark font-heading">Christopher Nsiangani</h3>
                                <p className="text-naaya-terracotta font-semibold text-xs md:text-sm uppercase tracking-wider font-heading">Fondateur de naaya & papa engagé</p>
                            </div>

                            <blockquote className="text-[clamp(1.35rem,4vw,2.25rem)] font-extrabold text-naaya-dark mb-4 md:mb-6 leading-tight font-heading">
                                &ldquo;Je voulais laisser un héritage à mes enfants.&rdquo;
                            </blockquote>

                            <div className="text-naaya-dark/80 mb-6 space-y-4 text-base md:text-lg leading-relaxed font-light sm:font-normal">
                                <p>
                                    Suite à des épreuves de santé, j’ai ressenti l&apos;urgence de laisser une trace durable à mes enfants.
                                </p>
                                <p>
                                    C’est en les observant écouter leurs conteuses que le manque est apparu comme une évidence : <strong className="text-naaya-dark font-bold">presque aucun récit ne reflétait leurs origines, ni la merveilleuse richesse culturelle du monde d&apos;aujourd&apos;hui.</strong>
                                </p>
                                <p>
                                    Avec naaya, nous créons un compagnon d&apos;enfance bienveillant pour <strong className="text-naaya-dark font-bold">apprendre en rêvant</strong>, sans écran, et en transmettant avec fierté la mémoire de nos racines.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>

            </div>
        </section>
    );
};

export default Founder;
