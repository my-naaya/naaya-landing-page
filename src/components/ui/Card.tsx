"use client";

// =============================================
// Composant UI — Card
// =============================================
// Conteneur générique de la charte Naaya.
// Props :
//   - variant   : "default" | "bordered" | "elevated"
//   - className : classes supplémentaires
//   - children  : contenu de la carte
// =============================================

import React from "react";

export interface CardProps {
    /**
     * Variante visuelle :
     * - "default"  : fond blanc, légère ombre douce
     * - "bordered" : fond blanc + bordure visible
     * - "elevated" : fond blanc + ombre prononcée (mise en valeur forte)
     */
    variant?: "default" | "bordered" | "elevated";
    /** Classes CSS supplémentaires */
    className?: string;
    children: React.ReactNode;
}

// ── Classes par variante ─────────────────────────────
const VARIANT_CLASSES: Record<Required<CardProps>["variant"], string> = {
    default:  "bg-white shadow-sm",
    bordered: "bg-white border border-naaya-dark/10",
    elevated: "bg-white shadow-lg shadow-naaya-dark/10",
};

export function Card({ variant = "default", className = "", children }: CardProps) {
    return (
        <div
            className={[
                // Base commune : padding standard Naaya + coins arrondis
                "p-6 rounded-2xl",
                VARIANT_CLASSES[variant],
                className,
            ].join(" ")}
        >
            {children}
        </div>
    );
}

export default Card;
