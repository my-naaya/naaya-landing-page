import React from 'react';

interface HandDrawnPillOutlineProps {
    /** Couleur du trait d'encre (par défaut #3c3c3b / naaya-dark) */
    strokeColor?: string;
    className?: string;
}

/**
 * Classes communes pour harmoniser les CTA équipés du contour fait main :
 * positionnement relatif pour le SVG, arrondi complet, micro-élévation et ombre d'encre au survol.
 */
export const HAND_DRAWN_CTA_BASE =
    "relative inline-flex items-center justify-center rounded-full transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_6px_0_rgba(60,60,59,0.14)] active:translate-y-0 active:scale-[0.98] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-naaya-dark";

/**
 * Contour SVG façon trait d'encre dessiné à la main
 * (plus appuyé à gauche, en haut et en bas, plus fin sur l'arc droit).
 */
export const HandDrawnPillOutline: React.FC<HandDrawnPillOutlineProps> = ({
    strokeColor = "#3c3c3b",
    className = "",
}) => (
    <svg
        aria-hidden="true"
        viewBox="0 0 260 58"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${className}`}
    >
        {/* Contour complet fin et net (donne le trait léger sur l'arc droit) */}
        <path
            d="M 29 1.6 C 85 1.1, 175 2.1, 231 1.7 C 248.5 1.7, 258.5 13.5, 258.6 29 C 258.7 44.5, 248.2 56.3, 231 56.3 C 175 56.8, 85 55.9, 29 56.4 C 11.5 56.4, 1.4 44.8, 1.4 29 C 1.4 13.2, 11.5 1.6, 29 1.6 Z"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
        />
        {/* Trait d'encre plus appuyé à gauche, en haut et en bas, qui s'affine avant l'arc droit */}
        <path
            d="M 235 2.0 C 178 2.4, 88 1.2, 29 1.8 C 11.2 1.8, 1.6 13.4, 1.5 29 C 1.5 44.6, 11.4 56.2, 29 56.2 C 88 55.7, 178 56.6, 235 55.9"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
        />
        {/* Légère passe d'encre secondaire sur l'arc gauche pour l'effet dessiné à la main */}
        <path
            d="M 42 1.9 C 22 1.9, 2.2 12.8, 2.1 29 C 2.1 45.2, 22 56.0, 44 56.1"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeOpacity="0.75"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
        />
    </svg>
);
