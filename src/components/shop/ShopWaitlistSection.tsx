"use client";

// =============================================
// ShopWaitlistSection - Formulaire d'inscription liste d'attente
// Typographie stricte (Amatic SC pour les titres, Work Sans pour le corps) :
// - H2 : font-heading font-bold
// - Paragraphes : font-body font-normal / fin
// Respect strict RGPD : consentement parental explicite, lien politique confidentialite,
// aucune donnee d'enfant demandee.
// =============================================

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Check, ShieldCheck, Mail, User } from 'lucide-react';
import { toast } from 'sonner';
import { subscribeToNewsletter } from '@/services/newsletter';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

interface ShopWaitlistSectionProps {
    className?: string;
}

interface WindowWithRecaptcha {
    grecaptcha?: {
        execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
}

export default function ShopWaitlistSection({ className = '' }: ShopWaitlistSectionProps) {
    const [firstName, setFirstName] = useState('');
    const [email, setEmail] = useState('');
    const [parentConsent, setParentConsent] = useState(false);
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const validateEmail = (val: string) => {
        return String(val)
            .toLowerCase()
            .match(
                /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
            );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!firstName.trim()) {
            const msg = 'Veuillez renseigner votre prénom.';
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }

        if (!validateEmail(email)) {
            const msg = 'Veuillez saisir une adresse email valide.';
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }

        if (!parentConsent) {
            const msg = 'Veuillez cocher la case de consentement parental pour continuer.';
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }

        setStatus('loading');
        setErrorMessage('');

        try {
            let recaptchaToken = '';
            const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
            const win = typeof window !== 'undefined' ? (window as unknown as WindowWithRecaptcha) : undefined;

            if (win?.grecaptcha && siteKey) {
                try {
                    recaptchaToken = await win.grecaptcha.execute(siteKey, {
                        action: 'waitlist_signup',
                    });
                } catch (recaptchaErr) {
                    console.warn("reCAPTCHA non exécuté :", recaptchaErr);
                }
            }

            await subscribeToNewsletter({
                email: email.trim(),
                firstName: firstName.trim(),
                recaptchaToken,
                consent: true,
            });

            setStatus('success');
            toast.success("Vous êtes bien inscrit(e) sur la liste d'attente !");
        } catch (err: unknown) {
            console.error("Erreur inscription liste d'attente :", err);
            setStatus('error');
            const msg = err instanceof Error ? err.message : "Une erreur est survenue lors de l'inscription. Merci de réessayer.";
            setErrorMessage(msg);
            toast.error(msg);
        }
    };

    return (
        <section 
            id="liste-attente" 
            aria-labelledby="titre-liste-attente"
            className={`bg-naaya-green text-naaya-cream rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 md:p-14 relative overflow-hidden font-body ${className}`}
        >
            <div className="max-w-3xl mx-auto relative z-10 space-y-6">
                
                {/* Badge d'etape */}
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-naaya-terracotta text-white text-xs font-body font-bold uppercase tracking-wider shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Phase de pré-lancement</span>
                </div>

                {/* H2 officiel */}
                <h2 
                    id="titre-liste-attente"
                    className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight"
                >
                    Rejoindre la liste d&apos;attente
                </h2>

                {/* Texte de presentation */}
                <p className="font-body font-normal text-base sm:text-lg text-white/80 leading-relaxed">
                    naaya n&apos;est pas encore en vente directe. Inscrivez-vous pour être prévenu en priorité dès l&apos;ouverture de la campagne de financement participatif et suivre les étapes du projet.
                </p>

                {status === 'success' ? (
                    <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-100 p-6 sm:p-8 rounded-2xl animate-fade-in space-y-2">
                        <div className="flex items-center gap-2 font-body font-bold text-xl sm:text-2xl text-emerald-300">
                            <Check className="w-6 h-6 text-emerald-400" />
                            <span>Merci {firstName} !</span>
                        </div>
                        <p className="font-body font-normal text-sm sm:text-base text-white/90">
                            Votre inscription est bien enregistrée. Vous recevrez un email dès l&apos;ouverture des réservations de la boîte à histoires naaya.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            
                            {/* Prenom du parent */}
                            <div className="flex flex-col text-left">
                                <label htmlFor="waitlist-firstname" className="text-xs font-bold font-body mb-1.5 text-white/90">
                                    Prénom du parent
                                </label>
                                <div className="relative">
                                    <User className="w-4 h-4 text-naaya-dark/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        id="waitlist-firstname"
                                        type="text"
                                        required
                                        placeholder="Votre prénom"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        disabled={status === 'loading'}
                                        className="w-full pl-11 pr-4 py-3.5 rounded-full text-naaya-dark bg-[#fffce8] border-2 border-transparent focus:border-naaya-terracotta focus:outline-none transition-colors text-sm sm:text-base font-body font-normal"
                                    />
                                </div>
                            </div>

                            {/* Email du parent */}
                            <div className="flex flex-col text-left">
                                <label htmlFor="waitlist-email" className="text-xs font-bold font-body mb-1.5 text-white/90">
                                    Adresse email
                                </label>
                                <div className="relative">
                                    <Mail className="w-4 h-4 text-naaya-dark/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        id="waitlist-email"
                                        type="email"
                                        required
                                        placeholder="votre-email@exemple.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        disabled={status === 'loading'}
                                        className="w-full pl-11 pr-4 py-3.5 rounded-full text-naaya-dark bg-[#fffce8] border-2 border-transparent focus:border-naaya-terracotta focus:outline-none transition-colors text-sm sm:text-base font-body font-normal"
                                    />
                                </div>
                            </div>

                        </div>

                        {/* Case de consentement RGPD */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-left">
                            <label className="flex items-start gap-3 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    required
                                    checked={parentConsent}
                                    onChange={(e) => setParentConsent(e.target.checked)}
                                    className="mt-1 h-4 w-4 rounded border-white/30 text-naaya-terracotta focus:ring-naaya-terracotta focus:ring-offset-0 cursor-pointer"
                                />
                                <span className="text-xs sm:text-sm font-body font-normal text-white/80 leading-snug">
                                    En tant que parent ou responsable légal, j&apos;accepte de recevoir par email les informations concernant le lancement de la boîte à histoires naaya, conformément à la{' '}
                                    <Link href="/politique-de-confidentialite/" className="text-white underline hover:text-naaya-yellow">
                                        politique de confidentialité
                                    </Link>.
                                </span>
                            </label>
                        </div>

                        {errorMessage && (
                            <p className="text-rose-300 text-xs text-left font-body font-normal" role="alert">
                                {errorMessage}
                            </p>
                        )}

                        {/* Bouton d'action CTA */}
                        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                            <button
                                type="submit"
                                disabled={status === 'loading'}
                                className={`${HAND_DRAWN_CTA_BASE} px-8 py-4 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-body font-bold text-sm sm:text-base disabled:opacity-60 cursor-pointer gap-2`}
                            >
                                <HandDrawnPillOutline strokeColor="#fffce8" />
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                    {status === 'loading' ? (
                                        <>
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            <span>Inscription en cours...</span>
                                        </>
                                    ) : (
                                        <span>Rejoindre la liste d&apos;attente</span>
                                    )}
                                </span>
                            </button>

                            <div className="flex items-center gap-2 text-xs font-body font-normal text-white/60">
                                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>Données parentales protégées : aucune information sur les enfants n&apos;est collectée.</span>
                            </div>
                        </div>

                    </form>
                )}

            </div>
        </section>
    );
}
