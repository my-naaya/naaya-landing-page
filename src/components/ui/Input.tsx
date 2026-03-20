"use client";

// =============================================
// Composant UI — Input
// =============================================
// Champ de saisie générique de la charte Naaya.
// Props :
//   - label       : texte affiché au-dessus du champ
//   - error       : message d'erreur en rouge en dessous
//   - placeholder : texte indicatif à l'intérieur
//   - type        : "text" | "email" | "password" | "tel" | etc.
//   - value       : valeur du champ (contrôlé)
//   - onChange    : callback de changement
//   - id          : identifiant unique (requis pour l'accessibilité label ↔ input)
// =============================================

import React from "react";

export interface InputProps {
    /** Identifiant unique — lie le label au champ pour l'accessibilité */
    id: string;
    /** Label affiché au-dessus du champ */
    label?: string;
    /** Message d'erreur affiché en rouge en dessous */
    error?: string;
    /** Texte indicatif à l'intérieur du champ */
    placeholder?: string;
    /** Type HTML (text, email, password, tel...) */
    type?: React.HTMLInputTypeAttribute;
    /** Valeur du champ (composant contrôlé) */
    value?: string;
    /** Callback déclenché à chaque modification */
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    /** Désactiver le champ */
    disabled?: boolean;
    /** Classe CSS supplémentaire sur le wrapper */
    className?: string;
    /** Champ obligatoire */
    required?: boolean;
}

export function Input({
    id,
    label,
    error,
    placeholder,
    type = "text",
    value,
    onChange,
    disabled = false,
    className = "",
    required = false,
}: InputProps) {
    return (
        // Wrapper contenant le label, l'input et le message d'erreur
        <div className={`flex flex-col gap-1.5 ${className}`}>
            {/* Label affiché au-dessus du champ si fourni */}
            {label && (
                <label
                    htmlFor={id}
                    className="text-sm font-semibold text-naaya-dark/70"
                >
                    {label}
                    {/* Indicateur visuel de champ obligatoire */}
                    {required && <span className="text-naaya-terracotta ml-1" aria-hidden="true">*</span>}
                </label>
            )}

            {/* Champ de saisie */}
            <input
                id={id}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                disabled={disabled}
                required={required}
                // aria-invalid signale aux lecteurs d'écran que le champ est en erreur
                aria-invalid={!!error}
                // aria-describedby lie le champ au message d'erreur
                aria-describedby={error ? `${id}-error` : undefined}
                className={[
                    // Base
                    "w-full rounded-xl px-4 h-12 text-naaya-dark outline-none transition-all",
                    // Bordure et focus
                    "border bg-naaya-cream/30",
                    // État normal
                    !error && "border-naaya-dark/10 focus:border-naaya-terracotta focus:ring-2 focus:ring-naaya-terracotta/30",
                    // État erreur
                    error && "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200",
                    // État désactivé
                    disabled && "opacity-50 cursor-not-allowed bg-black/5",
                ]
                    .filter(Boolean)
                    .join(" ")}
            />

            {/* Message d'erreur en rouge, affiché seulement si error est défini */}
            {error && (
                <p
                    id={`${id}-error`}
                    className="text-red-600 text-xs font-medium"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

export default Input;
