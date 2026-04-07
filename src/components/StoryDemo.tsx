"use client";

import React, { useState, useEffect } from 'react';
// ThemeOption toujours utilisé pour le menu déroulant "Thème"
// CultureOption retiré (n'est plus utilisé depuis la migration vers firstName)
import { ThemeOption } from '../types';
import { IconSparkles, IconPlay } from './Icons';
import { toast } from 'sonner';
// Import Firestore : db = instance de la base de données
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { trackEvent } from '@/utils/analytics';

// Ancienne Cloud Function — désactivée et remplacée par l'écriture Firestore directe
// import { generateStoryPreview } from '@/services/storyGenerator';

const StoryDemo: React.FC = () => {
    // État local : prénom de l'enfant (champ texte)
    const [firstName, setFirstName] = useState("");
    // État local : thème de l'histoire (menu déroulant)
    const [theme, setTheme] = useState<ThemeOption>(ThemeOption.LEGENDS);
    // État de chargement pendant l'écriture Firestore
    const [loading, setLoading] = useState(false);
    // Verrou : un seul essai autorisé par session (anti-spam)
    const [hasGenerated, setHasGenerated] = useState(false);
    // Message de confirmation affiché après succès
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    useEffect(() => {
        const generated = localStorage.getItem('naaya_story_generated');
        if (generated) {
            setHasGenerated(true);
        }
    }, []);

    const handleGenerate = async () => {
        if (hasGenerated) return;

        // Validation légère : le prénom doit être renseigné
        if (!firstName.trim()) {
            toast.error("Entrez le prénom de votre enfant pour continuer ✨");
            return;
        }

        // Tracking GTM : l'utilisateur clique sur "Générer une histoire"
        trackEvent('generate_story_click', { firstName, theme });

        setLoading(true);
        setSuccessMessage(null);

        try {
            // ─────────────────────────────────────────────────────────
            // Enregistrement dans Firestore — collection "Home_stories"
            // Règle Firestore : allow create: if true (écriture publique)
            // Aucune authentification requise pour ce formulaire de démo
            // ─────────────────────────────────────────────────────────
            await addDoc(collection(db, 'Home_stories'), {
                firstName: firstName.trim(),   // Prénom de l'enfant
                theme: theme,                  // Thème choisi
                createdAt: serverTimestamp(),  // Date/heure côté serveur
                source: 'storydemo',           // Origine de l'entrée
            });

            console.log(`[Home_stories] Entrée créée : ${firstName} / ${theme}`);

            // Verrou + feedback visuel
            localStorage.setItem('naaya_story_generated', 'true');
            setHasGenerated(true);
            setSuccessMessage(`Histoire prête pour ${firstName.trim()} ! 🎉`);
            toast.success(`Histoire prête pour ${firstName.trim()} ! 🎉`);

        } catch (error: any) {
            console.error("[Home_stories] Erreur Firestore :", error);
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
                <div className="text-left md:text-center mb-10 md:mb-16">
                    <span className="inline-block px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-naaya-cream/10 border border-naaya-cream/20 text-naaya-sage text-xs md:text-sm font-bold uppercase tracking-widest mb-4 md:mb-6 backdrop-blur-md font-heading">
                        Atelier des rêves
                    </span>
                    <h2 className="text-3xl md:text-5xl font-bold mb-4 md:mb-6 font-heading">La magie des mots</h2>
                    <p className="text-lg md:text-2xl text-naaya-cream/70 max-w-2xl md:mx-auto leading-relaxed font-sans">
                        Entrez un prénom, choisissez un thème, et laissez naaya tisser un début d'histoire unique pour votre enfant.
                    </p>
                </div>

                <div className="bg-naaya-cream/5 backdrop-blur-xl rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-12 border border-naaya-cream/10 shadow-2xl relative">
                    <div className="absolute -top-4 -right-4 w-16 h-16 md:w-24 md:h-24 bg-naaya-terracotta/20 rounded-full blur-xl"></div>

                    {/* Grille des deux champs */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 mb-8 md:mb-10">
                        {/* Champ Prénom */}
                        <div className="space-y-2 md:space-y-3">
                            <label className="text-xs md:text-sm font-bold text-naaya-sage uppercase tracking-wider ml-1">Prénom de l'enfant</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Ex: Léo, Amina..."
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    className="w-full bg-naaya-dark/50 border-2 border-naaya-cream/20 hover:border-naaya-terracotta/50 text-naaya-cream text-base md:text-lg rounded-2xl p-4 md:p-5 focus:outline-none focus:ring-4 focus:ring-naaya-terracotta/20 transition-all"
                                />
                            </div>
                        </div>

                        {/* Champ Thème — inchangé */}
                        <div className="space-y-2 md:space-y-3">
                            <label className="text-xs md:text-sm font-bold text-naaya-sage uppercase tracking-wider ml-1">Thème de l'histoire</label>
                            <div className="relative">
                                <select
                                    value={theme}
                                    onChange={(e) => setTheme(e.target.value as ThemeOption)}
                                    className="w-full appearance-none bg-naaya-dark/50 border-2 border-naaya-cream/20 hover:border-naaya-terracotta/50 text-naaya-cream text-base md:text-lg rounded-2xl p-4 md:p-5 focus:outline-none focus:ring-4 focus:ring-naaya-terracotta/20 transition-all cursor-pointer"
                                >
                                    {Object.values(ThemeOption).map((t) => (
                                        <option key={t} value={t} className="text-naaya-dark bg-naaya-cream">{t}</option>
                                    ))}
                                </select>
                                <div className="absolute right-5 top-1/2 transform -translate-y-1/2 pointer-events-none text-naaya-cream/50">
                                    ▼
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bouton de soumission */}
                    <div className="text-left md:text-center">
                        <button
                            onClick={handleGenerate}
                            disabled={loading || hasGenerated}
                            className={`w-full md:w-auto group relative inline-flex items-center justify-center gap-3 px-8 py-4 md:px-10 md:py-5 bg-naaya-terracotta hover:bg-naaya-terracotta-light text-white font-bold text-lg rounded-2xl shadow-[0_0_20px_rgba(233,78,22,0.4)] hover:shadow-[0_0_30px_rgba(233,78,22,0.6)] transition-all hover:-translate-y-1 transform font-heading disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            <IconSparkles className={`w-5 h-5 ${loading ? 'animate-spin' : 'animate-pulse'}`} />
                            <span>{loading ? 'Enregistrement...' : hasGenerated ? 'Extrait enregistré ✓' : 'Générer un extrait magique'}</span>
                        </button>
                    </div>

                    {/* Message de succès affiché après l'écriture Firestore */}
                    {successMessage && (
                        <div className="mt-8 md:mt-10 p-6 md:p-8 bg-naaya-cream/95 rounded-3xl text-naaya-dark shadow-lg animate-fade-in relative overflow-hidden text-left">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-naaya-terracotta to-naaya-sage"></div>
                            <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6 text-left">
                                <div className="flex-shrink-0 w-12 h-12 md:w-16 md:h-16 rounded-full bg-naaya-terracotta flex items-center justify-center text-white shadow-lg ring-4 ring-naaya-terracotta/20">
                                    <IconPlay className="w-6 h-6 md:w-8 md:h-8 ml-1" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-base md:text-lg mb-2 md:mb-3 text-naaya-terracotta uppercase tracking-wide font-heading">Votre histoire commence ici</h4>
                                    <p className="text-lg md:text-2xl leading-relaxed font-sans text-naaya-dark">
                                        {successMessage}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default StoryDemo;
