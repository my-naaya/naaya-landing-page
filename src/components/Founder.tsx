"use client";

import React from 'react';
import Image from 'next/image';

const Founder: React.FC = () => {
    return (
        <section className="py-16 md:py-24 bg-naaya-cream">
            <div className="max-w-6xl mx-auto px-4 md:px-6">
                <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16 bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-16 shadow-lg border border-naaya-dark/5">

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
                                <h3 className="text-xl md:text-2xl font-bold text-naaya-dark">Christopher Nsiangani</h3>
                                <p className="text-naaya-terracotta font-bold text-xs md:text-sm uppercase tracking-wider">Fondateur, naaya</p>
                            </div>

                            <blockquote className="text-[clamp(1.35rem,4vw,2.25rem)] font-extrabold text-naaya-dark mb-4 md:mb-6 leading-tight">
                                "Je voulais laisser un héritage à mes enfants."
                            </blockquote>

                            <div className="text-naaya-dark/80 mb-6 md:mb-8 space-y-4">
                                <p>
                                    Suite à mes problèmes de santé, j’ai voulu laisser un héritage à mes enfants. Je savais que cela passerait par l’entrepreneuriat mais je ne savais pas dans quel domaine.
                                </p>
                                <p>
                                    C’est en voyant mes enfants écouter leurs <strong>boîtes à histoires</strong> que j’ai eu un déclic, que j’ai constaté un manque : <strong className="text-naaya-dark font-semibold">très peu de diversité, très peu de récits liés à leurs origines.</strong> Un manque partagé par de nombreuses familles que mon associé et moi avons pu rencontrer.
                                </p>
                                <p>
                                    En créant naaya, nous offrons une alternative pour <strong>apprendre en s'amusant</strong>, sans écran, et en célébrant la richesse de nos cultures.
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
