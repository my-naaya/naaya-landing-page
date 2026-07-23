"use client";

import React from 'react';
import Image from 'next/image';
import { IconSparkles, IconCheck } from './Icons';

interface HeroProps {
    ctaId?: string;
    ctaText?: string;
}

const Hero: React.FC<HeroProps> = ({ 
    ctaId = "newsletter", 
    ctaText = "Rejoindre l'aventure" 
}) => {
    const arguments_marketing = [
        "Stimule l’imaginaire",
        "Crée des moments de partage",
        "Sans écran, sans onde",
        "Renforce l’identité culturelle"
    ];

    const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <section className="relative w-full overflow-hidden pt-[50px] pb-16 md:pt-[50px] md:pb-32 px-4 md:px-6 bg-gradient-to-b from-naaya-cream to-[#fff5d6]">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center relative z-10">

                {/* Text Content */}
                <div className="order-1 flex flex-col items-start text-left">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-naaya-cream/80 border border-naaya-sage shadow-sm text-naaya-dark text-xs md:text-sm font-bold tracking-wide uppercase mb-6 animate-fade-in backdrop-blur-sm font-heading">
                        <Image 
                            src="/assets/logo-ulule.webp" 
                            alt="Ulule" 
                            width={20} 
                            height={20} 
                            className="w-4 h-4 md:w-5 md:h-5 object-contain" 
                        />
                        <span>Bientôt sur Ulule</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-naaya-dark leading-tight mb-6 md:mb-8 tracking-tight font-heading">
                        La boîte à histoires <span className="relative inline-block text-naaya-terracotta">
                            <span className="relative z-10">sans écran</span>
                            <span className="absolute bottom-1 md:bottom-2 left-0 w-full h-3 md:h-4 bg-naaya-sage/40 -z-0 rounded-sm"></span>
                        </span>,<br />
                        pour vos enfants ❤️
                    </h1>

                    <p className="text-lg md:text-2xl text-naaya-dark/80 mb-8 max-w-xl leading-relaxed font-medium">
                        naaya est une <strong>conteuse audio personnalisée</strong> qui invite chaque enfant à grandir avec des récits qui lui ressemblent. Une aventure éducative magique pour découvrir le monde, loin des écrans.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 mb-8 md:mb-12 w-full max-w-2xl bg-naaya-cream/60 p-6 md:p-8 rounded-3xl border border-white/50 shadow-sm backdrop-blur-md">
                        {arguments_marketing.map((arg, index) => (
                            <div key={index} className="flex items-start gap-3 md:gap-4 text-left">
                                <div className="flex-shrink-0 w-6 h-6 md:w-8 md:h-8 rounded-full bg-naaya-terracotta/10 flex items-center justify-center text-naaya-terracotta mt-0.5 border border-naaya-terracotta/20">
                                    <IconCheck className="w-4 h-4 md:w-5 md:h-5 stroke-[3]" />
                                </div>
                                <span className="text-base md:text-lg font-bold text-naaya-dark leading-tight">{arg}</span>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 md:gap-4 w-full sm:w-auto font-heading">
                        <a
                            href={`#${ctaId}`}
                            onClick={(e) => handleScroll(e, ctaId)}
                            className="px-6 py-3.5 md:px-8 md:py-4 bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white font-bold text-lg rounded-2xl shadow-[0_10px_20px_-10px_rgba(233,78,22,0.5)] hover:shadow-[0_15px_25px_-10px_rgba(233,78,22,0.6)] transition-all transform hover:-translate-y-1 active:translate-y-0 text-center"
                            aria-label={ctaText}
                        >
                            {ctaText}
                        </a>
                        <a
                            href="#how-it-works"
                            onClick={(e) => handleScroll(e, 'how-it-works')}
                            className="px-6 py-3.5 md:px-8 md:py-4 bg-naaya-cream border-2 border-naaya-sage text-naaya-dark font-bold text-lg rounded-2xl hover:bg-white transition-colors text-center shadow-sm hover:shadow-md"
                            aria-label="Découvrir le fonctionnement"
                        >
                            Découvrir
                        </a>
                    </div>
                </div>

                {/* Hero Image */}
                <div className="order-2 relative flex justify-center mt-8 md:mt-0">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[130%] h-[130%] bg-naaya-sage/40 rounded-full blur-3xl -z-10 animate-pulse"></div>

                    <div className="relative w-full max-w-[280px] md:max-w-md animate-float">
                        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2rem] md:rounded-[2.5rem] border-4 md:border-8 border-white shadow-2xl transform rotate-2 hover:rotate-0 transition-transform duration-500 ease-out">
                            <Image
                                src="/assets/header-child.webp"
                                alt="Enfant écoutant une histoire sur une conteuse audio sans écran naaya"
                                fill
                                priority
                                className="object-cover"
                                sizes="(max-width: 768px) 280px, 448px"
                            />
                        </div>

                        {/* Floating badge */}
                        <div className="absolute -bottom-4 md:-bottom-6 -right-2 md:-right-4 bg-naaya-cream p-3 md:p-5 rounded-2xl shadow-xl flex items-center gap-3 md:gap-4 animate-float border border-naaya-dark/5 max-w-[160px] md:max-w-[200px]">
                            <div className="w-10 h-10 md:w-12 md:h-12 flex-shrink-0 rounded-full bg-naaya-green flex items-center justify-center text-white font-bold text-lg md:text-xl">
                                ∞
                            </div>
                            <div>
                                <p className="text-[10px] md:text-xs text-naaya-dark/60 font-bold uppercase tracking-wider mb-0.5 md:mb-1">Garantie</p>
                                <p className="text-naaya-dark font-extrabold text-base md:text-lg leading-none">Réparable</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
