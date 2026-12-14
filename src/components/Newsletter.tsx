"use client";

import React, { useState } from 'react';
import { IconHeart } from './Icons';
import { toast } from 'sonner';
import { subscribeToNewsletter } from '@/services/newsletter';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

const Newsletter: React.FC = () => {
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const validateEmail = (email: string) => {
        return String(email)
            .toLowerCase()
            .match(
                /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
            );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!firstName.trim()) {
            setStatus('error');
            const msg = 'Veuillez entrer votre prénom.';
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }

        if (!validateEmail(email)) {
            setStatus('error');
            const msg = 'Veuillez entrer une adresse email valide.';
            setErrorMessage(msg);
            toast.error(msg);
            return;
        }

        setStatus('loading');
        setErrorMessage('');

        try {
            let recaptchaToken = '';
            const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

            if (typeof (window as any).grecaptcha !== 'undefined' && siteKey) {
                try {
                    recaptchaToken = await (window as any).grecaptcha.execute(siteKey, { action: 'newsletter_signup' });
                    if (!recaptchaToken) {
                        console.warn("reCAPTCHA execute a renvoyé un token vide.");
                    }
                } catch (err) {
                    console.warn("Erreur reCAPTCHA:", err);
                }
            } else {
                console.warn("reCAPTCHA n'est pas disponible ou siteKey manquante.");
            }

            // Appel via le service centralisé (plus de fetch direct ici)
            await subscribeToNewsletter({
                email: email.trim(),
                firstName: firstName.trim(),
                recaptchaToken,
                consent: true,
            });

            // Succès : mise à jour de l'interface + tracking GTM
            setStatus('success');
            toast.success("Génial ! Vous êtes bien inscrit à la newsletter.");
        } catch (error: any) {
            console.error("Erreur lors de l'inscription:", error);
            setStatus('error');
            const msg = error.message || "Une erreur est survenue lors de l'inscription. Veuillez réessayer.";
            setErrorMessage(msg);
            toast.error(msg);
        }
    };

    return (
        <section id="newsletter" className="scroll-mt-24 py-16 md:py-24 bg-naaya-green text-naaya-cream text-left md:text-center px-4 md:px-6 relative overflow-hidden">
            <div className="max-w-3xl mx-auto relative z-10">
                <IconHeart className="w-10 h-10 md:w-12 md:h-12 text-naaya-terracotta mx-0 md:mx-auto mb-4 md:mb-6 hover:scale-110 transition-transform duration-300" />

                <h2 className="text-[clamp(1.2rem,4.2vw,2.75rem)] font-extrabold text-naaya-cream mb-4 md:mb-6 font-heading leading-tight whitespace-nowrap">Ne manquez pas le lancement !</h2>
                <p className="text-base sm:text-lg md:text-xl text-naaya-cream/85 mb-8 leading-relaxed">
                    Inscrivez-vous pour être alerté du lancement de la campagne de financement participatif et bénéficiez de <span className="bg-naaya-yellow text-naaya-dark px-2 py-0.5 rounded-md font-bold">-20% sur les premières boîtes (&quot;Early Birds&quot;).</span>
                </p>

                {status === 'success' ? (
                    <div className="bg-naaya-emerald-500/15 border border-naaya-emerald-300 text-naaya-emerald-100 p-6 md:p-8 rounded-2xl animate-fade-in shadow-lg">
                        <p className="font-bold text-xl md:text-2xl mb-2">🎉 Merci {firstName} !</p>
                        <p className="text-base md:text-lg">Vous êtes bien sur la liste. Surveillez votre boîte mail, l'aventure commence bientôt.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4 max-w-lg md:mx-auto">
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <div className="flex flex-col text-left">
                                <label htmlFor="firstName" className="sr-only">Votre prénom</label>
                                <input
                                    id="firstName"
                                    type="text"
                                    required
                                    placeholder="Votre prénom"
                                    className="w-full px-5 py-3 md:px-6 md:py-4 rounded-full text-naaya-dark bg-naaya-cream border-2 border-transparent focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-70 text-base md:text-lg"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    disabled={status === 'loading'}
                                />
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1 flex flex-col text-left">
                                    <label htmlFor="email" className="sr-only">Votre email</label>
                                    <input
                                        id="email"
                                        type="email"
                                        required
                                        placeholder="Votre email de parent génial"
                                        className="w-full px-5 py-3 md:px-6 md:py-4 rounded-full text-naaya-dark bg-naaya-cream border-2 border-transparent focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-70 text-base md:text-lg"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        disabled={status === 'loading'}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={status === 'loading'}
                                    className={`${HAND_DRAWN_CTA_BASE} px-6 py-3 md:px-8 md:py-4 bg-naaya-terracotta hover:bg-naaya-terracotta-dark disabled:bg-gray-500 text-white font-bold disabled:transform-none disabled:cursor-wait whitespace-nowrap gap-2 text-base md:text-lg font-heading`}
                                >
                                    <HandDrawnPillOutline />
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {status === 'loading' ? (
                                            <>
                                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                                <span>Envoi...</span>
                                            </>
                                        ) : (
                                            "Je m'inscris"
                                        )}
                                    </span>
                                </button>
                            </div>
                        </form>
                        {status === 'error' && (
                            <p className="text-naaya-coral-300 text-sm mt-2 text-left">{errorMessage}</p>
                        )}
                    </div>
                )}

                <p className="mt-6 md:mt-8 text-xs md:text-sm text-naaya-cream/70">
                    Nous respectons vos données. Zéro spam, promis.
                </p>
            </div>
        </section>
    );
};

export default Newsletter;
