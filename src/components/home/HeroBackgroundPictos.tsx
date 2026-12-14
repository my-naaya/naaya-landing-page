import React from 'react';
import Image from 'next/image';

interface BackgroundPicto {
    src: string;
    wrapperClassName: string;
}

/**
 * 6 pictos vectoriels naaya placés de manière asymétrique (hors alignement en ligne)
 * avec des tailles contrastées (du petit 36px au grand 96px), dans les zones libres
 * et toujours derrière les contenus (z-0).
 */
const HERO_BACKGROUND_PICTOS: BackgroundPicto[] = [
    {
        // Grand (mobile : 56px ; desktop : 96px) - haut droit au-dessus de la photo
        src: '/assets/pictos/picto-fusee.svg',
        wrapperClassName:
            'top-2 right-4 w-14 h-14 md:top-7 md:right-[24%] xl:right-[26%] md:w-20 md:h-20 lg:w-24 lg:h-24 -rotate-12 opacity-75',
    },
    {
        // Petit (44px) - tout en haut à droite du badge Ulule
        src: '/assets/pictos/picto-globe.svg',
        wrapperClassName:
            'hidden md:block md:top-2 md:left-[29%] lg:left-[31%] md:w-11 md:h-11 rotate-12 opacity-65',
    },
    {
        // Moyen (64px) - bas gauche décalé vers le haut, sous les CTA
        src: '/assets/pictos/picto-feuille.svg',
        wrapperClassName:
            'hidden md:block md:bottom-12 md:left-[7%] xl:bottom-14 xl:left-[5%] md:w-14 md:h-14 lg:w-16 lg:h-16 -rotate-12 opacity-70',
    },
    {
        // Très petit (36px) - couloir central entre le texte et la photo sur grand écran
        src: '/assets/pictos/picto-coeur.svg',
        wrapperClassName:
            'hidden md:block md:bottom-16 md:left-[41%] xl:bottom-auto xl:top-[27%] xl:left-[52%] md:w-9 md:h-9 rotate-12 opacity-75',
    },
    {
        // Grand (88px) - bas-droit intermédiaire sur tablette, marge droite moyenne-basse sur desktop
        src: '/assets/pictos/picto-sans-ecran.svg',
        wrapperClassName:
            'hidden md:block md:bottom-10 md:right-[25%] xl:bottom-auto xl:top-[54%] xl:right-6 md:w-16 md:h-16 xl:w-[88px] xl:h-[88px] rotate-6 opacity-70',
    },
    {
        // Petit sur mobile (36px) / Moyen-petit sur desktop (56px) - tout en bas à droite
        src: '/assets/pictos/picto-boite-outils.svg',
        wrapperClassName:
            'bottom-3 right-5 w-9 h-9 md:bottom-4 md:right-[10%] xl:bottom-4 xl:right-[15%] md:w-12 md:h-12 lg:w-14 lg:h-14 -rotate-6 opacity-70',
    },
];

/**
 * Calque décoratif d'arrière-plan pour le Hero de la page d'accueil.
 * Ignoré par les lecteurs d'écran et les clics afin de préserver la lisibilité.
 */
const HeroBackgroundPictos: React.FC = () => {
    return (
        <div
            data-testid="hero-background-pictos"
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
        >
            <div className="relative mx-auto h-full w-full max-w-[1440px]">
                {HERO_BACKGROUND_PICTOS.map((picto) => (
                    <div
                        key={picto.src}
                        className={`absolute ${picto.wrapperClassName}`}
                    >
                        <Image
                            src={picto.src}
                            alt=""
                            width={96}
                            height={96}
                            unoptimized
                            className="h-full w-full object-contain"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HeroBackgroundPictos;
