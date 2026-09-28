import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { Network } from 'lucide-react';

export const metadata: Metadata = {
    title: "Nos partenaires",
    description: "Découvrez les acteurs et institutions qui accompagnent naaya dans son aventure.",
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: "/partenaires/",
    }
};

export default function PartnersPage() {
    return (
        <div className="w-full bg-naaya-cream text-naaya-dark font-sans">
            <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
                {/* Main Content */}
                <div className="flex-grow flex flex-col items-center w-full">
                    {/* Hero Section */}
                    <section className="w-full max-w-[1200px] px-6 pt-8 md:pt-12 pb-12 md:pb-20 flex flex-col md:flex-row gap-12 items-start">
                        <div className="flex-1 flex flex-col gap-6 max-w-2xl">
                            <h1 className="text-naaya-dark text-4xl md:text-5xl font-extrabold leading-[1.1] tracking-tight font-heading">
                                Un réseau au service de l'imaginaire
                            </h1>
                            <p className="text-naaya-dark/80 text-lg md:text-xl font-medium leading-relaxed max-w-xl">
                                Nous collaborons avec des acteurs passionnés pour promouvoir la diversité culturelle et soutenir la création sous toutes ses formes. Ensemble, nous construisons un écosystème durable.
                            </p>


                            {/* Anchor Navigation - Hidden temporarily
                            <div className="flex flex-wrap gap-8 mt-8 pt-8 border-t border-naaya-dark/10">
                                <a href="#editions" className="group flex items-center gap-2 text-naaya-dark font-bold text-base hover:text-naaya-terracotta transition-colors">
                                    Éditions
                                    <span className="block h-0.5 w-0 bg-naaya-terracotta transition-all duration-300 group-hover:w-full"></span>
                                </a>
                                <a href="#distributeurs" className="group flex items-center gap-2 text-naaya-dark font-bold text-base hover:text-naaya-terracotta transition-colors">
                                    Distributeurs
                                    <span className="block h-0.5 w-0 bg-naaya-terracotta transition-all duration-300 group-hover:w-full"></span>
                                </a>
                                <a href="#institutions" className="group flex items-center gap-2 text-naaya-dark font-bold text-base hover:text-naaya-terracotta transition-colors">
                                    Institutions
                                    <span className="block h-0.5 w-0 bg-naaya-terracotta transition-all duration-300 group-hover:w-full"></span>
                                </a>
                            </div>
                            */}
                        </div>

                        {/* Hero Abstract Visual */}
                        <div className="hidden md:flex flex-1 justify-end items-center">
                            <div className="relative w-64 h-64 md:w-96 md:h-96 rounded-full bg-gradient-to-tr from-[#e6e2d8] to-white flex items-center justify-center shadow-inner overflow-hidden">
                                <Network className="w-24 h-24 text-naaya-terracotta/20" />
                            </div>
                        </div>
                    </section>

                    {/* Partners Content */}
                    <div className="w-full max-w-[1200px] px-6 pb-24 flex flex-col items-center justify-center min-h-[40vh]">
                        <div className="text-center max-w-2xl mx-auto space-y-6">
                            <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark font-heading">
                                Ils nous accompagnent
                            </h2>
                            <p className="text-naaya-dark/80 text-lg md:text-xl font-medium leading-relaxed">
                                Nous construisons actuellement nos premiers partenariats avec des acteurs engagés pour l’éveil des enfants.
                            </p>
                            <div className="w-16 h-1 bg-naaya-terracotta mx-auto rounded-full opacity-50 mt-8"></div>
                        </div>

                        {/* 
                            PLACEHOLDERS FOR FUTURE CONTENT:
                            The previous sections (Editions, Distributeurs, Institutions) have been removed 
                            but the structure is ready to be re-implemented here.
                        */}
                    </div>
                </div>

                {/* CTA Block */}
                <section className="w-full bg-naaya-dark text-white py-24 px-6 flex justify-center">
                    <div className="w-full max-w-[1200px] flex flex-col md:flex-row items-center justify-between gap-10">
                        <div className="flex flex-col gap-4 max-w-2xl text-center md:text-left">
                            <h2 className="text-3xl md:text-4xl font-bold leading-tight font-heading">Vous partagez nos valeurs ? <br />Construisons la suite ensemble.</h2>
                            <p className="text-white/70 text-lg">Rejoignez un réseau dynamique dédié à l'innovation culturelle.</p>
                        </div>
                        <a
                            href="mailto:contact@my-naaya.com?subject=Devenir%20partenaire"
                            className="flex min-w-[200px] cursor-pointer items-center justify-center overflow-hidden rounded-xl h-14 px-8 bg-naaya-terracotta hover:bg-orange-600 text-white text-base font-bold leading-normal tracking-wide transition-all shadow-lg hover:shadow-naaya-terracotta/30"
                        >
                            <span className="truncate">devenir partenaire</span>
                        </a>
                    </div>
                </section>
            </div>
        </div>
    );
}
