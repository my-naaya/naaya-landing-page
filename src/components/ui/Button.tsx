"use client";

// =============================================
// Composant UI — Button
// =============================================
// Bouton générique de la charte Naaya.
// Props :
//   - variant  : "primary" | "secondary" | "ghost" | "destructive"
//   - size     : "sm" | "md" | "lg"
//   - isLoading: affiche un spinner + désactive le clic
//   - disabled : désactive le bouton
// =============================================

import React from "react";

// Types des props du bouton
export interface ButtonProps {
    /** Style visuel du bouton */
    variant?: "primary" | "secondary" | "ghost" | "destructive";
    /** Taille du bouton */
    size?: "sm" | "md" | "lg";
    /** Affiche un spinner et désactive le clic (ex: pendant un envoi de formulaire) */
    isLoading?: boolean;
    /** Désactiver le bouton */
    disabled?: boolean;
    /** Type HTML du bouton (utile dans les formulaires) */
    type?: "button" | "submit" | "reset";
    /** Contenu du bouton */
    children: React.ReactNode;
    /** Classe CSS supplémentaire */
    className?: string;
    /** Gestionnaire de clic */
    onClick?: () => void;
}

// ── Classes de base ──────────────────────────────────
// Communes à toutes les variantes
const BASE_CLASSES =
    "inline-flex items-center justify-center gap-2 font-bold rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed select-none";

// ── Classes par variante ─────────────────────────────
const VARIANT_CLASSES: Record<Required<ButtonProps>["variant"], string> = {
    primary:
        "bg-naaya-terracotta text-white hover:bg-naaya-terracotta/90 active:scale-[0.98] shadow-md shadow-naaya-terracotta/20 hover:shadow-lg hover:-translate-y-0.5 focus-visible:ring-naaya-terracotta disabled:opacity-60",
    secondary:
        "bg-naaya-green text-naaya-cream hover:bg-naaya-green/90 active:scale-[0.98] shadow-md hover:shadow-lg hover:-translate-y-0.5 focus-visible:ring-naaya-green disabled:opacity-60",
    ghost:
        "bg-transparent text-naaya-dark border border-naaya-dark/20 hover:bg-naaya-dark/5 focus-visible:ring-naaya-dark disabled:opacity-50",
    destructive:
        "bg-red-600 text-white hover:bg-red-700 active:scale-[0.98] shadow-md focus-visible:ring-red-600 disabled:opacity-60",
};

// ── Classes par taille ───────────────────────────────
const SIZE_CLASSES: Record<Required<ButtonProps>["size"], string> = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
};

// ── Spinner SVG simple ───────────────────────────────
function Spinner() {
    return (
        <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
        </svg>
    );
}

// ── Composant ────────────────────────────────────────
export function Button({
    variant = "primary",
    size = "md",
    isLoading = false,
    disabled = false,
    type = "button",
    children,
    className = "",
    onClick,
}: ButtonProps) {
    const isDisabled = disabled || isLoading;

    return (
        <button
            type={type}
            disabled={isDisabled}
            onClick={onClick}
            className={[
                BASE_CLASSES,
                VARIANT_CLASSES[variant],
                SIZE_CLASSES[size],
                className,
            ].join(" ")}
            // Accessibilité : signale l'état de chargement aux lecteurs d'écran
            aria-busy={isLoading}
        >
            {/* Spinner affiché à gauche pendant le chargement */}
            {isLoading && <Spinner />}
            {/* Texte légèrement grisé pendant le chargement */}
            <span className={isLoading ? "opacity-70" : undefined}>{children}</span>
        </button>
    );
}

export default Button;
