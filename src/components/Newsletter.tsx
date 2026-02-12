"use client";

import React, { useState } from 'react';
import { IconHeart } from './Icons';
import { db } from '@/services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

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
            setErrorMessage('Veuillez entrer votre prénom.');
            return;
        }

        if (!validateEmail(email)) {
            setStatus('error');
            setErrorMessage('Veuillez entrer une adresse email valide.');
            return;
        }

        setStatus('loading');
        setErrorMessage('');

        try {
            let recaptchaToken = '';
            const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '6LeJGGYsAAAAALy7PG_xvfwRSehzRIglzMUQv6AB';

            if (typeof (window as any).grecaptcha !== 'undefined' && siteKey) {
                try {
                    recaptchaToken = await (window as any).grecaptcha.execute(siteKey, { action: 'newsletter_signup' });
                } catch (err) {
                    console.warn("Erreur reCAPTCHA:", err);
                }
            }

            // 1. Enregistrement dans Firebase Firestore (toujours gratuit)
            try {
                await addDoc(collection(db, 'registrations'), {
                    email: email.trim(),
                    firstName: firstName.trim(),
                    createdAt: serverTimestamp(),
                    source: 'website_v2'
                });
                console.log("Inscription enregistrée dans Firestore");
            } catch (fsError) {
                console.error("Erreur Firestore (non bloquante):", fsError);
                // On continue même si Firestore échoue, pour tenter la sync Brevo
            }

            // 2. Appel à l'API Hostinger pour synchronisation Brevo (évite Blaze)
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.my-naaya.com';
            const response = await fetch(`${apiUrl}/subscribe.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email.trim(),
                    firstName: firstName.trim(),
                    recaptchaToken: recaptchaToken
                }),
            });

            // On tente de lire le JSON, mais on gère si le serveur renvoie autre chose
            let result;
            try {
                result = await response.json();
            } catch (e) {
                result = { success: response.ok, message: "Réponse du serveur invalide" };
            }

            if (response.ok && result.success) {
                setStatus('success');
                if (typeof (window as any).dataLayer !== 'undefined') {
                    (window as any).dataLayer.push({
                        event: 'newsletter_signup',
                        method: 'email'
                    });
                }
            } else {
                setStatus('error');
                setErrorMessage(result.message || "Une erreur est survenue lors de l'inscription. Veuillez réessayer.");
            }
        } catch (error) {
            console.error("Erreur lors de l'inscription:", error);
            setStatus('error');
            setErrorMessage("Une erreur est survenue lors de l'inscription. Veuillez réessayer.");
        }
    };

    return (
        <section id="newsletter" className="scroll-mt-24 py-16 md:py-24 bg-naaya-green text-naaya-cream text-left md:text-center px-4 md:px-6 relative overflow-hidden">
            <div className="max-w-2xl mx-auto relative z-10">
                <IconHeart className="w-10 h-10 md:w-12 md:h-12 text-naaya-terracotta mx-0 md:mx-auto mb-4 md:mb-6 animate-bounce" />

                <h2 className="text-3xl md:text-5xl font-bold mb-4 md:mb-6">Ne manquez pas le lancement !</h2>
                <p className="text-lg md:text-xl text-naaya-cream/70 mb-8">
                    Inscrivez-vous pour être alerté du lancement de la campagne de financement participatif et bénéficiez de <span className="text-white font-bold">-20% sur les premières boîtes ("Early Birds").</span>
                </p>

                {status === 'success' ? (
                    <div className="bg-green-500/10 border border-green-500 text-green-300 p-6 md:p-8 rounded-2xl animate-fade-in shadow-lg">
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
                                    className="w-full px-5 py-3 md:px-6 md:py-4 rounded-xl text-naaya-dark bg-naaya-cream border-2 border-transparent focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-70 text-base md:text-lg"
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
                                        className="w-full px-5 py-3 md:px-6 md:py-4 rounded-xl text-naaya-dark bg-naaya-cream border-2 border-transparent focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-70 text-base md:text-lg"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        disabled={status === 'loading'}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={status === 'loading'}
                                    className="px-6 py-3 md:px-8 md:py-4 bg-naaya-terracotta hover:bg-naaya-terracotta-dark disabled:bg-gray-500 text-white font-bold rounded-xl shadow-lg transition-transform hover:-translate-y-1 active:translate-y-0 disabled:transform-none disabled:cursor-wait whitespace-nowrap flex items-center justify-center gap-2 text-base md:text-lg font-heading"
                                >
                                    {status === 'loading' ? (
                                        <>
                                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                            <span>Envoi...</span>
                                        </>
                                    ) : (
                                        "Je m'inscris"
                                    )}
                                </button>
                            </div>
                        </form>
                        {status === 'error' && (
                            <p className="text-red-400 text-sm mt-2 text-left">{errorMessage}</p>
                        )}
                    </div>
                )}

                <p className="mt-6 md:mt-8 text-xs md:text-sm text-naaya-cream/50">
                    Nous respectons vos données. Zéro spam, promis.
                </p>
            </div>
        </section>
    );
};

export default Newsletter;
