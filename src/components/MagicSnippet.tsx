"use client";

import React, { useState } from 'react';
import { IconSparkles, IconClose } from './Icons';
import { toast } from 'sonner';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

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

interface MagicSnippetProps {
    id?: string;
    variant?: 'default' | 'accent';
    maintenanceMode?: boolean;
}

const MagicSnippet: React.FC<MagicSnippetProps> = ({ id, variant = 'default', maintenanceMode = false }) => {
    const [firstName, setFirstName] = useState('');
    const [email, setEmail] = useState('');
    const [culture, setCulture] = useState(CULTURES[0]);
    const [theme, setTheme] = useState(THEMES[0]);
    
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    
    // États pour le plan de secours (Maintenance)
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [leadEmail, setLeadEmail] = useState('');
    const [leadStatus, setLeadStatus] = useState<'idle' | 'loading' | 'success'>('idle');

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

        // Si le mode maintenance est activé, on intercepte ici
        if (maintenanceMode) {
            setLeadEmail(email); // On pré-remplit l'email de la modal avec celui du formulaire
            setIsModalOpen(true);
            return;
        }

        setStatus('loading');
        setErrorMessage('');

        // Sauvegarde de l'email dans Firestore (collection leads_salon)
        if (db) {
            try {
                await addDoc(collection(db, 'leads_salon'), {
                    email: email.trim(),
                    firstName: firstName.trim() || 'Inconnu',
                    source: 'salon_generation',
                    createdAt: serverTimestamp()
                });
                console.log("Lead enregistré avec succès !");
            } catch (firestoreError) {
                console.error("Erreur lors de l'enregistrement dans Firestore (non bloquant) :", firestoreError);
            }
        } else {
            console.warn("Firebase Firestore (db) n'est pas initialisé. Le lead n'a pas pu être enregistré.");
        }

        try {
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
            
        } catch (error: unknown) {
            console.error("Erreur de génération :", error);
            setStatus('error');
            const msg = error instanceof Error ? error.message : "Une erreur est survenue lors de la création de l'histoire.";
            setErrorMessage(msg);
            toast.error(msg);
        }
    };

    const handleLeadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateEmail(leadEmail)) {
            toast.error('Veuillez entrer une adresse email valide.');
            return;
        }

        if (!db) {
            console.error("Firebase Firestore (db) n'est pas initialisé. Vérifiez les variables d'environnement.");
            toast.error("Connexion impossible au serveur. Veuillez réessayer plus tard.");
            setLeadStatus('idle');
            return;
        }

        setLeadStatus('loading');

        try {
            // Enregistrement dans la collection leads_salon
            await addDoc(collection(db, 'leads_salon'), {
                email: leadEmail,
                firstName: firstName || 'Inconnu', // Valeur par défaut si vide
                source: 'salon_maintenance',
                createdAt: serverTimestamp()
            });

            setLeadStatus('success');
            toast.success("C'est noté ! Vous serez prévenu en priorité.");
            
            // Fermeture automatique après 2 secondes
            setTimeout(() => {
                setIsModalOpen(false);
                setLeadStatus('idle');
            }, 2000);

        } catch (error) {
            console.error("Erreur détaillée lors de l'enregistrement du lead :", error);
            toast.error("Une erreur est survenue lors de l'enregistrement. Réessayez plus tard.");
            setLeadStatus('idle');
        }
    };

    return (
        <section 
            id={id}
            className={`py-16 md:py-24 ${variant === 'accent' ? 'bg-[#f6deae]' : 'bg-naaya-cream'} text-naaya-dark px-4 md:px-6 relative overflow-hidden`}
        >
            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-10">
                    <IconSparkles className="w-12 h-12 text-naaya-terracotta mx-auto mb-4" />
                    <h2 className="text-3xl md:text-5xl font-bold mb-4">Générez une histoire magique</h2>
                    <p className="text-lg text-naaya-dark/70 max-w-2xl mx-auto">
                        Découvrez en direct la magie de Naaya. Demandez à notre Intelligence Artificielle un court conte sur-mesure pour votre enfant, et recevez-le bientôt en version audio !
                    </p>
                </div>

                <div className="flex justify-center py-12">
                    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-stone-100">
                        {status === 'success' ? (
                            <div className="relative z-10 flex flex-col items-center justify-center py-12 text-center">
                                <h3 className="text-2xl font-heading font-bold text-naaya-terracotta mb-4">
                                    C'est envoyé ! 🌟
                                </h3>
                                <p className="text-lg leading-relaxed text-stone-700">
                                    Surveillez la boîte de réception de <strong>{email}</strong> !
                                </p>
                                <p className="text-md text-stone-500 mt-2">
                                    L'histoire magique de {firstName} devrait arriver dans quelques instants.
                                </p>
                                <button 
                                    onClick={() => setStatus('idle')}
                                    className="mt-8 text-naaya-terracotta font-semibold hover:underline"
                                >
                                    Générer une autre histoire
                                </button>
                            </div>
                        ) : (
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
                        )}
                    </div>
                </div>
            </div>

            {/* Modal du Plan de Secours (Maintenance) */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-naaya-dark/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden relative animate-float-slow">
                        <button 
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 transition-colors"
                        >
                            <IconClose className="w-6 h-6" />
                        </button>
                        
                        <div className="p-8 text-center">
                            <div className="w-20 h-20 bg-naaya-yellow/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <IconSparkles className="w-10 h-10 text-naaya-terracotta" />
                            </div>
                            
                            <h3 className="text-2xl font-bold text-naaya-dark mb-4 font-heading">Victime de son succès !</h3>
                            
                            <p className="text-stone-600 mb-8 leading-relaxed">
                                100 histoires ont déjà été créées aujourd'hui. Nos lutins conteurs font une pause pour recharger leur magie. <br /><br />
                                <strong>Revenez demain ou laissez votre email pour être prioritaire.</strong>
                            </p>
                            
                            {leadStatus === 'success' ? (
                                <div className="bg-naaya-sage/10 text-naaya-green p-4 rounded-xl font-bold">
                                    ✨ C'est enregistré ! À très vite.
                                </div>
                            ) : (
                                <form onSubmit={handleLeadSubmit} className="flex flex-col gap-3">
                                    <input 
                                        type="email"
                                        placeholder="votre@email.com"
                                        required
                                        className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:border-naaya-terracotta focus:outline-none transition-colors"
                                        value={leadEmail}
                                        onChange={(e) => setLeadEmail(e.target.value)}
                                        disabled={leadStatus === 'loading'}
                                    />
                                    <button 
                                        type="submit"
                                        disabled={leadStatus === 'loading'}
                                        className="w-full px-6 py-4 bg-naaya-yellow hover:bg-naaya-yellow/80 text-naaya-dark font-bold rounded-xl shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                                    >
                                        {leadStatus === 'loading' ? 'Enregistrement...' : 'Être averti du retour de la magie'}
                                    </button>
                                    <p className="text-[10px] text-stone-400 mt-2 text-center">
                                        En vous inscrivant, vous acceptez de recevoir des nouvelles de Naaya. <br />
                                        Vous pourrez vous désabonner à tout moment.
                                    </p>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default MagicSnippet;
