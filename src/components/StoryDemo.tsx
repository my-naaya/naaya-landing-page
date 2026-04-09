"use client";

import React, { useState, useEffect } from 'react';
import { ThemeOption } from '../types';
import { IconSparkles } from './Icons';
import { toast } from 'sonner';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { trackEvent } from '@/utils/analytics';

const StoryDemo: React.FC = () => {
    const [firstName, setFirstName] = useState("");
    const [email, setEmail] = useState("");
    const [theme, setTheme] = useState<ThemeOption>(ThemeOption.LEGENDS);
    const [loading, setLoading] = useState(false);
    const [hasGenerated, setHasGenerated] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const generated = localStorage.getItem('naaya_story_generated');
        if (generated) setHasGenerated(true);
    }, []);

    // Validation email — true si le format est correct (ex: test@example.com)
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    // Le bouton est actif uniquement si prénom + email valide + pas déjà soumis + pas en chargement
    const isFormValid = firstName.trim().length > 0 && isEmailValid && !hasGenerated && !loading;

    const handleGenerate = async () => {
        if (!isFormValid) return;

        console.log("[StoryDemo] Envoi vers Firestore...", { firstName, email, theme });

        trackEvent('generate_story_click', { firstName, theme });
        setLoading(true);

        try {
            const docRef = await addDoc(collection(db, 'Home_stories'), {
                firstName: firstName.trim(),
                email: email.trim(),
                theme,
                createdAt: serverTimestamp(),
                source: 'storydemo',
            });

            console.log("[Home_stories] ✅ Document créé :", docRef.id);

            localStorage.setItem('naaya_story_generated', 'true');
            setHasGenerated(true);
            setShowSuccess(true);
            toast.success(`Magie enclenchée pour ${firstName.trim()} ! ✨`);

        } catch (error: any) {
            console.error("[Home_stories] ❌ Erreur Firestore :", error.code, error.message);
            toast.error("Désolé, une erreur est survenue. Vérifie ta connexion.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="py-16 md:py-24 bg-naaya-green text-naaya-cream relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-naaya-terracotta/20 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-naaya-sage/10 rounded-full blur-[100px]"></div>

            <div className="max-w-5xl mx-auto px-4 md:px-6 relative z-10">

                {/* En-tête de la section */}
                <div className="text-left md:text-center mb-10 md:mb-16">
                    <span className="inline-block px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-naaya-cream/10 border border-naaya-cream/20 text-naaya-sage text-xs md:text-sm font-bold uppercase tracking-widest mb-4 md:mb-6 backdrop-blur-md font-heading">
                        Atelier des rêves
                    </span>
                    <h2 className="text-3xl md:text-5xl font-bold mb-4 md:mb-6 font-heading">
                        La magie des mots
                    </h2>
                    <p className="text-lg md:text-2xl text-naaya-cream/70 max-w-2xl md:mx-auto leading-relaxed font-sans">
                        Entrez un prénom, choisissez un thème, et laissez naaya tisser un début d&apos;histoire unique pour votre enfant.
                    </p>
                </div>

                {/* Carte principale */}
                <div className="bg-naaya-cream/5 backdrop-blur-xl rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-12 border border-naaya-cream/10 shadow-2xl relative">
                    <div className="absolute -top-4 -right-4 w-16 h-16 md:w-24 md:h-24 bg-naaya-terracotta/20 rounded-full blur-xl"></div>

                    {/* ── Message de succès OU Formulaire ── */}
                    {showSuccess ? (

                        /* ✅ Affiché après soumission réussie */
                        <div className="py-8 md:py-12 text-center">
                            <div className="flex flex-col items-center gap-6">
                                <div className="w-20 h-20 rounded-full bg-naaya-terracotta flex items-center justify-center text-4xl shadow-[0_0_40px_rgba(233,78,22,0.4)] ring-4 ring-naaya-terracotta/20">
                                    ✨
                                </div>
                                <h3 className="text-2xl md:text-3xl font-bold text-naaya-cream font-heading">
                                    La magie est en route !
                                </h3>
                                <p className="text-lg md:text-xl text-naaya-cream/80 font-sans max-w-md leading-relaxed">
                                    ✨ La magie est en route ! Surveille ta boîte mail, ton extrait audio arrive dans quelques instants.
                                </p>
                                <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-naaya-cream/10 border border-naaya-cream/20 text-naaya-sage text-sm font-sans">
                                    <span>📬</span>
                                    <span>Envoi vers <strong className="text-naaya-cream">{email}</strong></span>
                                </div>
                            </div>
                        </div>

                    ) : (

                        /* 📝 Formulaire interactif */
                        <>
                            {/* Grille des 3 champs */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-8 md:mb-10">

                                {/* Champ Prénom */}
                                <div className="space-y-2 md:space-y-3">
                                    <label
                                        htmlFor="story-firstname"
                                        className="block text-xs md:text-sm font-bold text-naaya-sage uppercase tracking-wider ml-1"
                                    >
                                        Prénom de l&apos;enfant
                                    </label>
                                    <input
                                        id="story-firstname"
                                        type="text"
                                        placeholder="Ex: Léo, Amina..."
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        autoComplete="off"
                                        className="w-full bg-naaya-dark/50 border-2 border-naaya-cream/20 hover:border-naaya-terracotta/50 text-naaya-cream text-base md:text-lg rounded-2xl p-4 md:p-5 focus:outline-none focus:ring-4 focus:ring-naaya-terracotta/20 transition-all placeholder:text-naaya-cream/30"
                                    />
                                </div>

                                {/* Champ Email */}
                                <div className="space-y-2 md:space-y-3">
                                    <label
                                        htmlFor="story-email"
                                        className="block text-xs md:text-sm font-bold text-naaya-sage uppercase tracking-wider ml-1"
                                    >
                                        Ton adresse email
                                    </label>
                                    <input
                                        id="story-email"
                                        type="email"
                                        placeholder="Ton adresse email magique..."
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        autoComplete="email"
                                        className="w-full bg-naaya-dark/50 border-2 border-naaya-cream/20 hover:border-naaya-terracotta/50 text-naaya-cream text-base md:text-lg rounded-2xl p-4 md:p-5 focus:outline-none focus:ring-4 focus:ring-naaya-terracotta/20 transition-all placeholder:text-naaya-cream/30"
                                    />
                                </div>

                                {/* Champ Thème */}
                                <div className="space-y-2 md:space-y-3">
                                    <label
                                        htmlFor="story-theme"
                                        className="block text-xs md:text-sm font-bold text-naaya-sage uppercase tracking-wider ml-1"
                                    >
                                        Thème de l&apos;histoire
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="story-theme"
                                            value={theme}
                                            onChange={(e) => setTheme(e.target.value as ThemeOption)}
                                            className="w-full appearance-none bg-naaya-dark/50 border-2 border-naaya-cream/20 hover:border-naaya-terracotta/50 text-naaya-cream text-base md:text-lg rounded-2xl p-4 md:p-5 focus:outline-none focus:ring-4 focus:ring-naaya-terracotta/20 transition-all cursor-pointer"
                                        >
                                            {Object.values(ThemeOption).map((t) => (
                                                <option key={t} value={t} className="text-naaya-dark bg-naaya-cream">
                                                    {t}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-naaya-cream/50">▼</div>
                                    </div>
                                </div>
                            </div>

                            {/* Bouton de soumission */}
                            {/* Ne devient actif que si prénom + email valide */}
                            <div className="text-left md:text-center">
                                <button
                                    id="story-submit"
                                    type="button"
                                    onClick={handleGenerate}
                                    disabled={!isFormValid}
                                    className="w-full md:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 md:px-10 md:py-5 bg-naaya-terracotta text-white font-bold text-lg rounded-2xl shadow-[0_0_20px_rgba(233,78,22,0.4)] transition-all font-heading
                                        enabled:hover:shadow-[0_0_30px_rgba(233,78,22,0.6)] enabled:hover:-translate-y-1
                                        disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <IconSparkles className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                                    <span>{loading ? 'Enregistrement...' : 'Générer un extrait magique'}</span>
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
};

export default StoryDemo;
