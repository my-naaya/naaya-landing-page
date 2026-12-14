"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, Heart, ShieldCheck, Compass } from 'lucide-react';

interface HeroProps {
    ctaId?: string;
    ctaText?: string;
    secondaryCtaId?: string;
    secondaryCtaText?: string;
    secondaryCtaHref?: string;
}

const Hero: React.FC<HeroProps> = ({ 
    ctaId = "reservation", 
    ctaText = "Réserver ma naaya",
    secondaryCtaId = "explorer",
    secondaryCtaText = "Découvrir",
    secondaryCtaHref
}) => {
    // Arguments marketing bienveillants avec leurs icônes dédiées
    const argumentsMarketing = [
        { label: "Stimule l’imaginaire", icon: Sparkles },
        { label: "Crée des moments de partage", icon: Heart },
        { label: "Sans écran, sans onde", icon: ShieldCheck },
        { label: "Renforce l’identité culturelle", icon: Compass }
    ];

    const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Met uniquement le mot "naaya" (toujours en minuscules) en gras dans le libellé du bouton
    const renderButtonLabel = (text: string) => {
        const parts = text.split(/(naaya)/gi);
        return parts.map((part, idx) =>
            part.toLowerCase() === 'naaya' ? (
                <strong key={idx} className="font-bold">
                    naaya
                </strong>
            ) : (
                <React.Fragment key={idx}>{part}</React.Fragment>
            )
        );
    };

    // Contour SVG façon trait dessiné à la main (plus épais à gauche, en haut et en bas, plus fin à droite)
    const HandDrawnPillOutline = () => (
        <svg
            aria-hidden="true"
            viewBox="0 0 260 58"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
            {/* Contour complet fin et net (donne le trait léger sur l'arc droit) */}
            <path
                d="M 29 1.6 C 85 1.1, 175 2.1, 231 1.7 C 248.5 1.7, 258.5 13.5, 258.6 29 C 258.7 44.5, 248.2 56.3, 231 56.3 C 175 56.8, 85 55.9, 29 56.4 C 11.5 56.4, 1.4 44.8, 1.4 29 C 1.4 13.2, 11.5 1.6, 29 1.6 Z"
                fill="none"
                stroke="#141414"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
            />
            {/* Trait d'encre plus appuyé à gauche, en haut et en bas, qui s'affine avant l'arc droit */}
            <path
                d="M 235 2.0 C 178 2.4, 88 1.2, 29 1.8 C 11.2 1.8, 1.6 13.4, 1.5 29 C 1.5 44.6, 11.4 56.2, 29 56.2 C 88 55.7, 178 56.6, 235 55.9"
                fill="none"
                stroke="#141414"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
            />
            {/* Légère passe d'encre secondaire sur l'arc gauche pour l'effet dessiné à la main */}
            <path
                d="M 42 1.9 C 22 1.9, 2.2 12.8, 2.1 29 C 2.1 45.2, 22 56.0, 44 56.1"
                fill="none"
                stroke="#141414"
                strokeWidth="1.5"
                strokeOpacity="0.75"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );

    const handDrawnButtonBaseClasses =
        "group relative inline-flex items-center justify-center min-h-[52px] sm:min-h-[56px] sm:min-w-[230px] md:min-w-[248px] px-7 py-3.5 rounded-full text-[#141414] font-body font-normal text-base md:text-lg tracking-normal text-center whitespace-nowrap transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_6px_0_rgba(20,20,20,0.12)] active:translate-y-0 active:scale-[0.98] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]";

    return (
        <section className="relative w-full overflow-hidden pt-[50px] pb-16 md:pt-[50px] md:pb-32 px-4 md:px-6 bg-gradient-to-b from-naaya-cream via-[#fff9e6] to-[#fff5d6]">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center relative z-10">

                {/* Contenu textuel à gauche */}
                <div className="order-1 flex flex-col items-start text-left">
                    {/* Badge Ulule interactif avec puce pulsante douce */}
                    <div className="relative inline-flex items-center gap-2 px-4 py-1.5 md:px-5 md:py-2 rounded-full bg-naaya-cream/90 shadow-xs text-naaya-dark text-xs md:text-sm font-bold tracking-wide uppercase mb-6 animate-fade-in backdrop-blur-sm font-heading">
                        <HandDrawnPillOutline />
                        <Image 
                            src="/assets/logo-ulule.webp" 
                            alt="Ulule" 
                            width={20} 
                            height={20} 
                            className="relative z-10 w-4 h-4 md:w-5 md:h-5 object-contain" 
                        />
                        <span className="relative z-10">Bientôt sur Ulule</span>
                        <span className="relative z-10 w-2 h-2 rounded-full bg-naaya-terracotta animate-pulse ml-0.5" />
                    </div>

                    <h1 className="text-[clamp(2.1rem,6vw,3.75rem)] font-extrabold text-naaya-dark leading-[1.12] mb-6 md:mb-8 tracking-tight font-heading">
                        La boîte à histoires <span className="text-naaya-terracotta">sans écran</span>,<br />
                        pour vos enfants ❤️
                    </h1>

                    <p className="text-base sm:text-lg text-naaya-dark/80 mb-8 max-w-xl leading-relaxed font-normal">
                        naaya est une <strong className="font-bold text-naaya-dark">conteuse audio personnalisée</strong> qui invite chaque enfant à grandir avec des récits qui lui ressemblent. Une aventure éducative magique pour découvrir le monde, loin des écrans.
                    </p>

                    {/* Grille des 4 atouts phares avec micro-animations au survol */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 mb-8 md:mb-12 w-full max-w-2xl bg-naaya-cream/80 p-5 md:p-7 rounded-3xl border border-white/80 shadow-xs backdrop-blur-md">
                        {argumentsMarketing.map((arg, index) => {
                            const IconComponent = arg.icon;
                            return (
                                <div 
                                    key={index} 
                                    className="group flex items-center gap-3 text-left p-2.5 -mx-2 rounded-2xl hover:bg-white/80 transition-all duration-300 cursor-default"
                                >
                                    <div className="w-10 h-10 rounded-full bg-naaya-terracotta/10 group-hover:bg-naaya-terracotta text-naaya-terracotta group-hover:text-white flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-xs group-hover:scale-110">
                                        <IconComponent size={20} className="transition-transform duration-300 group-hover:rotate-12" />
                                    </div>
                                    <span className="text-sm md:text-base font-semibold text-naaya-dark group-hover:text-naaya-terracotta leading-tight transition-colors duration-200">
                                        {arg.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {/* Boutons d'action illustrés façon trait dessiné à la main */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 md:gap-4 w-full sm:w-auto font-body">
                        <a
                            href={`#${ctaId}`}
                            onClick={(e) => handleScroll(e, ctaId)}
                            className={`${handDrawnButtonBaseClasses} bg-[#F4C860] hover:bg-[#f6cf70]`}
                            aria-label={ctaText}
                        >
                            <HandDrawnPillOutline />
                            <span className="relative z-10">{renderButtonLabel(ctaText)}</span>
                        </a>
                        {secondaryCtaHref ? (
                            <Link
                                href={secondaryCtaHref}
                                className={`${handDrawnButtonBaseClasses} bg-[#AAD3E3] hover:bg-[#b5dae8]`}
                                aria-label={secondaryCtaText}
                            >
                                <HandDrawnPillOutline />
                                <span className="relative z-10">{renderButtonLabel(secondaryCtaText)}</span>
                            </Link>
                        ) : (
                            <a
                                href={`#${secondaryCtaId}`}
                                onClick={(e) => handleScroll(e, secondaryCtaId)}
                                className={`${handDrawnButtonBaseClasses} bg-[#AAD3E3] hover:bg-[#b5dae8]`}
                                aria-label={secondaryCtaText}
                            >
                                <HandDrawnPillOutline />
                                <span className="relative z-10">{renderButtonLabel(secondaryCtaText)}</span>
                            </a>
                        )}
                    </div>
                </div>

                {/* Composition Visuelle : Lévitation douce & Ondes sonores de la conteuse */}
                <div className="order-2 relative flex justify-center mt-8 md:mt-0">
                    {/* Halo doux d'ambiance respirant */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[130%] h-[130%] bg-naaya-yellow/30 rounded-full blur-3xl -z-10 animate-soft-pulse"></div>

                    <div className="relative w-full max-w-[250px] md:max-w-[360px] animate-float">
                        {/* Photo principale de l'enfant émerveillé */}
                        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2rem] md:rounded-[2.5rem] border-4 md:border-8 border-white shadow-2xl transform rotate-2 hover:rotate-0 hover:scale-[1.02] transition-all duration-500 ease-out">
                            <Image
                                src="/assets/header-child.webp"
                                alt="Enfant écoutant une histoire sur une conteuse audio sans écran naaya"
                                fill
                                priority
                                className="object-cover"
                                sizes="(max-width: 768px) 250px, 360px"
                            />
                        </div>

                        {/* Carte produit vivante avec ondes sonores concentriques */}
                        <div className="absolute -bottom-6 -left-4 md:-bottom-8 md:-left-8 z-20 group">
                            {/* Ondes sonores qui se diffusent doucement depuis la conteuse */}
                            <div className="absolute inset-0 -m-3 rounded-2xl md:rounded-3xl border border-naaya-terracotta/40 animate-sound-wave-1 pointer-events-none" />
                            <div className="absolute inset-0 -m-3 rounded-2xl md:rounded-3xl border border-naaya-yellow/60 animate-sound-wave-2 pointer-events-none" />

                            <div className="relative bg-white/95 p-2.5 md:p-3 rounded-2xl md:rounded-3xl shadow-xl flex items-center gap-3 border border-naaya-dark/10 max-w-[210px] md:max-w-[240px] backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:-translate-y-1 group-hover:shadow-2xl">
                                <div className="w-14 h-14 md:w-16 md:h-16 relative rounded-xl overflow-hidden flex-shrink-0 bg-naaya-cream border border-naaya-dark/5 shadow-xs">
                                    <Image
                                        src="/assets/naaya_storyteller_box.png"
                                        alt="La conteuse audio sans écran naaya éco-conçue"
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                </div>
                                <div className="text-left">
                                    <span className="inline-block px-1.5 py-0.5 rounded-full bg-naaya-terracotta/10 text-naaya-terracotta text-xs font-bold uppercase tracking-wider mb-0.5">
                                        Éco-conçue
                                    </span>
                                    <p className="text-naaya-dark font-extrabold text-xs md:text-sm leading-tight">
                                        La boîte naaya
                                    </p>
                                    <p className="text-[11px] text-naaya-dark/70 font-light leading-tight mt-0.5 flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span>0 onde · 0 écran</span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Badge de garantie réparable flottant en contrepoint */}
                        <div className="absolute -top-3 -right-2 md:-top-4 md:-right-4 bg-naaya-cream/95 p-3 md:p-4 rounded-2xl shadow-lg flex items-center gap-3 border border-naaya-dark/5 max-w-[170px] md:max-w-[190px] z-20 backdrop-blur-sm animate-float-1 hover:scale-105 transition-transform">
                            <div className="w-9 h-9 md:w-10 md:h-10 flex-shrink-0 rounded-full bg-naaya-green flex items-center justify-center text-white font-bold text-base md:text-lg shadow-xs">
                                ∞
                            </div>
                            <div className="text-left">
                                <p className="text-xs text-naaya-dark/70 font-semibold uppercase tracking-wider mb-0.5">Garantie</p>
                                <p className="text-naaya-dark font-extrabold text-sm md:text-base leading-none">100% réparable</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
