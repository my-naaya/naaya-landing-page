"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, Heart, ShieldCheck, Compass } from 'lucide-react';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
import HeroBackgroundPictos from '@/components/home/HeroBackgroundPictos';

interface HeroProps {
    ctaId?: string;
    ctaText?: string;
    secondaryCtaId?: string;
    secondaryCtaText?: string;
    secondaryCtaHref?: string;
    showBackgroundPictos?: boolean;
}

const Hero: React.FC<HeroProps> = ({ 
    ctaId = "reservation", 
    ctaText = "Réserver ma naaya",
    secondaryCtaId = "explorer",
    secondaryCtaText = "Découvrir",
    secondaryCtaHref,
    showBackgroundPictos = false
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

    const handDrawnButtonBaseClasses =
        `group ${HAND_DRAWN_CTA_BASE} min-h-[52px] sm:min-h-[56px] sm:min-w-[230px] md:min-w-[248px] px-7 py-3.5 text-naaya-dark font-body font-normal text-base md:text-lg tracking-normal text-center whitespace-nowrap`;

    return (
        <section className="relative w-full overflow-hidden pt-[50px] pb-16 md:pt-[50px] md:pb-32 px-4 md:px-6 bg-naaya-cream">
            {showBackgroundPictos && <HeroBackgroundPictos />}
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
                                    <div className="w-10 h-10 rounded-full bg-naaya-coral-100 group-hover:bg-naaya-terracotta text-naaya-coral-900 group-hover:text-white flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-xs group-hover:scale-110">
                                        <IconComponent size={20} className="transition-transform duration-300 group-hover:rotate-12" />
                                    </div>
                                    <span className="text-sm md:text-base font-semibold text-naaya-dark group-hover:text-naaya-terracotta-dark leading-tight transition-colors duration-200">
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
                            className={`${handDrawnButtonBaseClasses} bg-naaya-yellow-500 hover:bg-naaya-yellow-400`}
                            aria-label={ctaText}
                        >
                            <HandDrawnPillOutline />
                            <span className="relative z-10">{renderButtonLabel(ctaText)}</span>
                        </a>
                        {secondaryCtaHref ? (
                            <Link
                                href={secondaryCtaHref}
                                className={`${handDrawnButtonBaseClasses} bg-naaya-cyan-200 hover:bg-naaya-cyan-300`}
                                aria-label={secondaryCtaText}
                            >
                                <HandDrawnPillOutline />
                                <span className="relative z-10">{renderButtonLabel(secondaryCtaText)}</span>
                            </Link>
                        ) : (
                            <a
                                href={`#${secondaryCtaId}`}
                                onClick={(e) => handleScroll(e, secondaryCtaId)}
                                className={`${handDrawnButtonBaseClasses} bg-naaya-cyan-200 hover:bg-naaya-cyan-300`}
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
                                    <span className="inline-block px-2 py-0.5 rounded-full bg-naaya-coral-100 text-naaya-coral-900 text-xs font-bold uppercase tracking-wider mb-0.5">
                                        Éco-conçue
                                    </span>
                                    <p className="text-naaya-dark font-extrabold text-xs md:text-sm leading-tight">
                                        La boîte naaya
                                    </p>
                                    <p className="text-[11px] text-naaya-muted font-normal leading-tight mt-0.5 flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-naaya-emerald-500 animate-pulse" />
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
