"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Check, Mail, User, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { subscribeToNewsletter } from '@/services/newsletter';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

// ==========================================================
// BlogNewsletter - Point de capture liste d'attente (Crowdfunding)
// Direction A : Parchemin chaleureux sable & terracotta
// Respect strict RGPD : consentement parental & zéro donnée d'enfant
// ==========================================================

interface WindowWithRecaptcha {
    grecaptcha?: {
        execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
}

const BlogNewsletter: React.FC = () => {
    const [firstName, setFirstName] = useState('');
    const [email, setEmail] = useState('');
    const [consent, setConsent] = useState(false);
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
            const msg = 'Veuillez renseigner une adresse email valide.';
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }

        if (!consent) {
            const msg = 'Veuillez cocher la case de consentement parental pour continuer.';
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }

        setStatus('loading');
        setErrorMessage('');

        try {
            // Récupération sécurisée du token reCAPTCHA v3 si configuré
            let recaptchaToken = 'bypass_local';
            const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
            const win = typeof window !== 'undefined' ? (window as unknown as WindowWithRecaptcha) : null;

            if (siteKey && win?.grecaptcha) {
                try {
                    recaptchaToken = await win.grecaptcha.execute(siteKey, {
                        action: 'blog_waitlist',
                    });
                } catch (recaptchaErr) {
                    console.warn('[reCAPTCHA] Non bloquant :', recaptchaErr);
                }
            }

            await subscribeToNewsletter({
                email: email.trim().toLowerCase(),
                firstName: firstName.trim(),
                recaptchaToken,
                consent: true,
            });

            setStatus('success');
            toast.success('Bienvenue dans la famille naaya ! Votre inscription est validée.');
        } catch (err: unknown) {
            console.error('[Blog Waitlist] Erreur inscription :', err);
            setStatus('error');
            const msg =
                err instanceof Error
                    ? err.message
                    : "Une erreur est survenue lors de l'inscription. Veuillez réessayer.";
            setErrorMessage(msg);
            toast.error(msg);
        }
    };

    return (
        <section id="liste-attente" className="max-w-5xl mx-auto px-6 sm:px-8 mb-20 scroll-mt-24">
            <div className="bg-naaya-yellow rounded-3xl p-8 sm:p-12 md:p-14 relative overflow-hidden shadow-xl border-2 border-naaya-terracotta/25">
                {/* Icône décorative en arrière-plan */}
                <div className="absolute -top-10 -right-10 text-white/30 transform rotate-12 pointer-events-none">
                    <Sparkles className="w-56 h-56" />
                </div>

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    {/* Colonne gauche : Promesse & réassurance */}
                    <div className="lg:col-span-6 space-y-4 text-left">
                        <div className="inline-flex items-center gap-2 bg-white/70 rounded-full px-4 py-1 backdrop-blur-sm shadow-sm">
                            <span className="text-xs font-bold uppercase tracking-wider text-naaya-dark font-body">
                                🚀 Bientôt sur Ulule
                            </span>
                        </div>

                        <h2 className="text-3xl sm:text-4xl font-extrabold text-naaya-dark font-heading leading-tight">
                            Offrez à votre enfant un voyage sans écran
                        </h2>

                        <p className="text-base sm:text-lg text-naaya-dark/85 font-normal leading-relaxed">
                            {"La première boîte à histoires audio éco-conçue arrive bientôt en précommande. Inscrivez-vous sur notre liste d'attente pour être prévenu en avant-première, profiter du tarif préférentiel de lancement et recevoir nos conseils exclusifs pour les histoires du soir."}
                        </p>

                        <div className="pt-2 space-y-2 text-xs sm:text-sm text-naaya-dark/75">
                            <div className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-naaya-terracotta flex-shrink-0" />
                                <span>{"Tarif 'Early Bird' réservé aux inscrits"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-naaya-terracotta flex-shrink-0" />
                                <span>{"Fiches d'activités audio et coloriages à imprimer offerts"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-naaya-terracotta flex-shrink-0" />
                                <span>{"Zéro publicité, zéro écran, matériaux biosourcés"}</span>
                            </div>
                        </div>
                    </div>

                    {/* Colonne droite : Formulaire ou confirmation */}
                    <div className="lg:col-span-6">
                        {status === 'success' ? (
                            <div className="bg-white/95 backdrop-blur-md rounded-2xl p-8 text-center space-y-4 shadow-md border border-naaya-terracotta/20 animate-fade-in">
                                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                                    ✓
                                </div>
                                <h3 className="text-2xl font-bold text-naaya-dark font-heading">
                                    Merci {firstName} !
                                </h3>
                                <p className="text-sm text-naaya-dark/80 leading-relaxed font-normal">
                                    {`Vous faites désormais partie des premiers explorateurs de naaya. Surveillez votre boîte mail (${email}) pour découvrir nos coulisses et la date d'ouverture du crowdfunding.`}
                                </p>
                                <div className="pt-2">
                                    <Link
                                        href="/boutique/"
                                        className={`${HAND_DRAWN_CTA_BASE} px-6 py-3 bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white font-bold text-xs uppercase tracking-wider font-body`}
                                    >
                                        <HandDrawnPillOutline />
                                        <span className="relative z-10">Découvrir notre boutique</span>
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <form
                                onSubmit={handleSubmit}
                                className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 sm:p-8 shadow-md border border-naaya-dark/10 space-y-4"
                                noValidate
                            >
                                <div className="space-y-3">
                                    {/* Champ Prénom */}
                                    <div>
                                        <label
                                            htmlFor="waitlist-firstname"
                                            className="block text-xs font-bold text-naaya-dark mb-1 font-body"
                                        >
                                            Votre prénom
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="waitlist-firstname"
                                                type="text"
                                                value={firstName}
                                                onChange={(e) => setFirstName(e.target.value)}
                                                placeholder="Ex: Camille"
                                                required
                                                disabled={status === 'loading'}
                                                className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-naaya-dark/15 text-naaya-dark text-sm placeholder:text-naaya-dark/40 focus:outline-none focus:ring-2 focus:ring-naaya-terracotta focus:border-transparent transition-all"
                                            />
                                            <User className="w-4 h-4 text-naaya-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        </div>
                                    </div>

                                    {/* Champ Email */}
                                    <div>
                                        <label
                                            htmlFor="waitlist-email"
                                            className="block text-xs font-bold text-naaya-dark mb-1 font-body"
                                        >
                                            Votre adresse email de parent
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="waitlist-email"
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="camille@exemple.fr"
                                                required
                                                disabled={status === 'loading'}
                                                className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-naaya-dark/15 text-naaya-dark text-sm placeholder:text-naaya-dark/40 focus:outline-none focus:ring-2 focus:ring-naaya-terracotta focus:border-transparent transition-all"
                                            />
                                            <Mail className="w-4 h-4 text-naaya-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                        </div>
                                    </div>
                                </div>

                                {/* Consentement explicite RGPD */}
                                <div className="flex items-start gap-2.5 pt-1">
                                    <input
                                        id="waitlist-consent"
                                        type="checkbox"
                                        checked={consent}
                                        onChange={(e) => setConsent(e.target.checked)}
                                        disabled={status === 'loading'}
                                        className="mt-1 w-4 h-4 rounded text-naaya-terracotta focus:ring-naaya-terracotta border-naaya-dark/20 cursor-pointer"
                                    />
                                    <label
                                        htmlFor="waitlist-consent"
                                        className="text-xs text-naaya-dark/75 leading-snug cursor-pointer select-none"
                                    >
                                        {"J'accepte de recevoir les actualités du lancement de naaya et nos conseils d'éveil audio. En savoir plus dans notre "}{' '}
                                        <Link
                                            href="/politique-de-confidentialite/"
                                            target="_blank"
                                            className="underline text-naaya-terracotta hover:text-naaya-terracotta-dark"
                                        >
                                            politique de confidentialité
                                        </Link>
                                        .
                                    </label>
                                </div>

                                {errorMessage && (
                                    <p className="text-xs text-red-600 font-semibold pt-1">
                                        {errorMessage}
                                    </p>
                                )}

                                {/* Bouton CTA d'inscription */}
                                <button
                                    type="submit"
                                    disabled={status === 'loading'}
                                    className={`w-full py-3.5 px-6 bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white font-bold text-sm gap-2 font-body cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${HAND_DRAWN_CTA_BASE}`}
                                >
                                    <HandDrawnPillOutline />
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {status === 'loading' ? (
                                            <span>Inscription en cours...</span>
                                        ) : (
                                            <>
                                                <span>{"Rejoindre la liste d'attente"}</span>
                                                <span>→</span>
                                            </>
                                        )}
                                    </span>
                                </button>

                                <p className="text-[11px] text-center text-naaya-dark/60 font-medium">
                                    {"Garanti sans spam : juste des nouvelles douces de notre lancement et des fiches d'activités à imprimer. Désinscription possible en un clic."}
                                </p>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BlogNewsletter;
