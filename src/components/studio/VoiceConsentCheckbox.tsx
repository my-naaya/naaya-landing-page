"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Info } from "lucide-react";

interface VoiceConsentCheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    className?: string;
}

/**
 * Composant de Consentement Biométrique Vocal (Art. 9 RGPD).
 * Case à cocher non pré-cochée obligatoire pour tout enregistrement ou traitement de timbre vocal.
 */
export default function VoiceConsentCheckbox({
    checked,
    onChange,
    disabled = false,
    className = "",
}: VoiceConsentCheckboxProps) {
    return (
        <div className={`p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-xl ${className}`}>
            <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                    disabled={disabled}
                    className="mt-0.5 size-4 rounded border-amber-300 text-naaya-terracotta focus:ring-naaya-terracotta cursor-pointer accent-naaya-terracotta"
                />
                <div className="space-y-1 text-xs">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        Consentement biométrique vocal (RGPD Article 9)
                    </span>
                    <p className="text-slate-600 leading-relaxed">
                        Je confirme être majeur(e) et autorise <strong>naaya</strong> à traiter mon échantillon vocal 
                        dans le seul but de générer les contes personnalisés pour mon foyer. 
                        Je reconnais que mon enregistrement ne servira <strong>jamais à réentraîner des modèles publics d&apos;IA</strong> et 
                        peut être supprimé à tout moment depuis mon compte.
                    </p>
                    <div className="pt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                        <Info className="w-3 h-3 text-slate-400" />
                        <Link 
                            href="/politique-de-confidentialite" 
                            target="_blank" 
                            className="underline hover:text-naaya-terracotta transition-colors"
                        >
                            Consulter notre charte de protection des données vocales
                        </Link>
                    </div>
                </div>
            </label>
        </div>
    );
}
