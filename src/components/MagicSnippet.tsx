"use client";

import React, { useState } from 'react';
import { IconSparkles } from './Icons';
import { toast } from 'sonner';

const CULTURES = [
    "Afrique",
    "Asie",
    "Amérique du Sud",
    "Amériques",
    "Europe",
    "Caraïbes",
    "Maghreb",
    "Océanie"
];

const THEMES = [
    "Amitié",
    "Nature",
    "Animaux magiques",
    "Aventure",
    "Courage",
    "Découverte",
    "Magie",
    "Rêve"
];

const MagicSnippet: React.FC = () => {
    const [firstName, setFirstName] = useState('');
    const [email, setEmail] = useState('');
    const [culture, setCulture] = useState(CULTURES[0]);
    const [theme, setTheme] = useState(THEMES[0]);
    
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [generatedText, setGeneratedText] = useState('');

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
            toast.error('Veuillez entrer le prénom de votre enfant.');
            return;
        }

        if (!validateEmail(email)) {
            toast.error('Veuillez entrer une adresse email valide.');
            return;
        }

        setStatus('loading');
        setErrorMessage('');
        setGeneratedText('');

        try {
            // Appel à la nouvelle API qui fait TOUT (Texte -> Audio -> Firebase -> Brevo)
            const response = await fetch('/api/generate-gift', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    firstName: firstName.trim(),
                    email: email.trim(),
                    culture,
                    theme
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Erreur lors de la génération");
            }

            setStatus('success');
            toast.success("Magie envoyée ! Vérifiez vos emails.");
            
        } catch (error: any) {
            console.error("Erreur de génération :", error);
            setStatus('error');
            const msg = error.message || "Une erreur est survenue lors de la création de l'histoire.";
            setErrorMessage(msg);
            toast.error(msg);
        }
    };

    return (
        <section className="py-16 md:py-24 bg-naaya-cream text-naaya-dark px-4 md:px-6 relative overflow-hidden">
            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-10">
                    <IconSparkles className="w-12 h-12 text-naaya-terracotta mx-auto mb-4" />
                    <h2 className="text-3xl md:text-5xl font-bold mb-4">Générez une histoire magique</h2>
                    <p className="text-lg text-naaya-dark/70 max-w-2xl mx-auto">
                        Découvrez en direct la magie de Naaya. Demandez à notre Intelligence Artificielle un court conte sur-mesure pour votre enfant, et recevez-le bientôt en version audio !
                    </p>
                </div>

                <div className="flex flex-col md:flex-row gap-8 items-start">
                    {/* Formulaire */}
                    <div className="w-full md:w-1/2 bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-stone-100">
                        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                            <div className="flex flex-col text-left">
                                <label htmlFor="firstName" className="font-semibold mb-1 text-sm text-stone-600">Prénom de l'enfant</label>
                                <input
                                    id="firstName"
                                    type="text"
                                    required
                                    placeholder="Ex: Léo"
                                    className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:border-naaya-terracotta focus:outline-none transition-colors"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    disabled={status === 'loading'}
                                />
                            </div>

                            <div className="flex flex-col text-left">
                                <label htmlFor="email" className="font-semibold mb-1 text-sm text-stone-600">Votre email (pour recevoir l'audio)</label>
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    placeholder="Ex: parent@exemple.com"
                                    className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:border-naaya-terracotta focus:outline-none transition-colors"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={status === 'loading'}
                                />
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1 flex flex-col text-left">
                                    <label htmlFor="culture" className="font-semibold mb-1 text-sm text-stone-600">Culture</label>
                                    <select
                                        id="culture"
                                        className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:border-naaya-terracotta focus:outline-none transition-colors appearance-none"
                                        value={culture}
                                        onChange={(e) => setCulture(e.target.value)}
                                        disabled={status === 'loading'}
                                    >
                                        {CULTURES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="flex-1 flex flex-col text-left">
                                    <label htmlFor="theme" className="font-semibold mb-1 text-sm text-stone-600">Thème</label>
                                    <select
                                        id="theme"
                                        className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:border-naaya-terracotta focus:outline-none transition-colors appearance-none"
                                        value={theme}
                                        onChange={(e) => setTheme(e.target.value)}
                                        disabled={status === 'loading'}
                                    >
                                        {THEMES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={status === 'loading'}
                                className="w-full mt-2 px-6 py-4 bg-naaya-terracotta hover:bg-naaya-terracotta-dark disabled:bg-gray-400 text-white font-bold rounded-xl shadow-md transition-transform hover:-translate-y-1 active:translate-y-0 disabled:transform-none flex items-center justify-center gap-2"
                            >
                                {status === 'loading' ? (
                                    <>
                                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                        Création en cours...
                                    </>
                                ) : (
                                    <>
                                        <IconSparkles className="w-5 h-5" />
                                        Générer l'histoire
                                    </>
                                )}
                            </button>

                            {status === 'error' && (
                                <p className="text-red-500 text-sm mt-2 text-center">{errorMessage}</p>
                            )}
                        </form>
                    </div>

                    {/* Résultat */}
                    <div className="w-full md:w-1/2 flex flex-col h-full">
                        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-md border-2 border-naaya-terracotta/20 flex-grow min-h-[300px] flex flex-col relative">
                            {/* Décoration */}
                            <div className="absolute top-4 right-4 opacity-10">
                                <IconSparkles className="w-24 h-24 text-naaya-terracotta" />
                            </div>

                            {status === 'idle' && (
                                <div className="flex flex-col items-center justify-center text-center h-full flex-grow text-stone-400">
                                    <IconSparkles className="w-12 h-12 mb-3 opacity-50" />
                                    <p>Remplissez le formulaire à gauche pour voir apparaître la magie ici.</p>
                                </div>
                            )}

                            {status === 'loading' && (
                                <div className="flex flex-col items-center justify-center h-full flex-grow text-naaya-terracotta space-y-4">
                                    <div className="flex gap-2">
                                        <div className="w-3 h-3 bg-naaya-terracotta rounded-full animate-bounce"></div>
                                        <div className="w-3 h-3 bg-naaya-terracotta rounded-full animate-bounce delay-100"></div>
                                        <div className="w-3 h-3 bg-naaya-terracotta rounded-full animate-bounce delay-200"></div>
                                    </div>
                                    <p className="font-medium animate-pulse text-center">
                                        Naaya prépare votre surprise...<br/>
                                        vous recevrez un email sous peu !
                                    </p>
                                </div>
                            )}

                            {status === 'success' && (
                                <div className="relative z-10 flex flex-col items-center justify-center h-full text-center">
                                    <h3 className="text-2xl font-heading font-bold text-naaya-terracotta mb-4">
                                        C'est envoyé ! 🌟
                                    </h3>
                                    <p className="text-lg leading-relaxed text-stone-700">
                                        Surveillez la boîte de réception de <strong>{email}</strong> !
                                    </p>
                                    <p className="text-md text-stone-500 mt-2">
                                        L'histoire magique de {firstName} devrait arriver dans quelques instants.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MagicSnippet;
