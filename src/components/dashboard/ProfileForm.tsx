"use client";

import React, { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import {
    updateProfile,
    sendPasswordResetEmail,
    updateEmail,
    User
} from 'firebase/auth';
import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from 'firebase/firestore';
import { useRouter } from 'next/navigation';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

// Structure des données profil dans Firestore (collection: users/{uid})
interface UserProfile {
    firstName: string;
    lastName: string;
    email: string;
    newsletter: boolean;
    notifications: boolean;
    updatedAt?: ReturnType<typeof serverTimestamp>;
}

// ─────────────────────────────────────────────
// Composant
// ─────────────────────────────────────────────

export default function ProfileForm() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [isDemo, setIsDemo] = useState(false);

    // Champs du formulaire
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [isEditingEmail, setIsEditingEmail] = useState(false);

    // Préférences — connectées à Firestore
    const [newsletter, setNewsletter] = useState(true);
    const [notifications, setNotifications] = useState(true);

    // État de chargement / messages
    const [loading, setLoading] = useState(false);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // ─────────────────────────────────────────
    // Chargement initial : récupère les données Auth + Firestore
    // ─────────────────────────────────────────

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
            if (currentUser) {
                // Utilisateur réel connecté
                setUser(currentUser);
                setIsDemo(false);
                setEmail(currentUser.email || '');

                // Tenter de charger le profil Firestore existant
                try {
                    const profileRef = doc(db, 'users', currentUser.uid);
                    const profileSnap = await getDoc(profileRef);

                    if (profileSnap.exists()) {
                        // Document Firestore trouvé → on remplit le formulaire
                        const data = profileSnap.data() as UserProfile;
                        setFirstName(data.firstName || '');
                        setLastName(data.lastName || '');
                        setNewsletter(data.newsletter ?? true);
                        setNotifications(data.notifications ?? true);
                    } else {
                        // Pas encore de document → on pré-remplit depuis Firebase Auth
                        const parts = (currentUser.displayName || '').split(' ');
                        setFirstName(parts[0] || '');
                        setLastName(parts.slice(1).join(' ') || '');
                    }
                } catch (err) {
                    console.error('Erreur chargement profil Firestore:', err);
                    // Fallback sur displayName si Firestore inaccessible
                    const parts = (currentUser.displayName || '').split(' ');
                    setFirstName(parts[0] || '');
                    setLastName(parts.slice(1).join(' ') || '');
                }
            } else {
                // MODE DÉMO : aucun utilisateur connecté (pour les tests UI)
                console.log('Aucun utilisateur, passage en Mode Démo');
                setIsDemo(true);
                setUser({ uid: 'mock-123', email: 'client@naaya.com', displayName: 'Client naaya', emailVerified: true } as User);
                setFirstName('Client');
                setLastName('naaya');
                setEmail('client@naaya.com');
            }
            setLoadingProfile(false);
        });

        return () => unsubscribe();
    }, [router]);

    // ─────────────────────────────────────────
    // Sauvegarde du profil → Firebase Auth + Firestore
    // ─────────────────────────────────────────

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        // MODE DÉMO : simulation de la sauvegarde sans écriture réelle
        if (isDemo) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            setMessage({ type: 'success', text: '(Mode Démo) Profil mis à jour avec succès.' });
            setLoading(false);
            return;
        }

        if (!user) return;

        try {
            const fullName = `${firstName} ${lastName}`.trim();

            // 1️⃣ Mise à jour du displayName dans Firebase Auth
            await updateProfile(user, { displayName: fullName });

            // 2️⃣ Synchronisation vers Firestore (collection: users/{uid})
            //    merge: true → on ne remplace pas les champs absents (ex: isPremium)
            const profileRef = doc(db, 'users', user.uid);
            await setDoc(profileRef, {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: user.email || email,
                newsletter,
                notifications,
                updatedAt: serverTimestamp(),    // Timestamp serveur (exact, non falsifiable)
            } satisfies Omit<UserProfile, 'updatedAt'> & { updatedAt: ReturnType<typeof serverTimestamp> }, { merge: true });

            setMessage({ type: 'success', text: 'Profil mis à jour avec succès.' });
        } catch (error) {
            console.error('Erreur mise à jour profil:', error);
            setMessage({ type: 'error', text: 'Erreur lors de la mise à jour du profil.' });
        } finally {
            setLoading(false);
        }
    };

    // ─────────────────────────────────────────
    // Sauvegarde des préférences seules (newsletter / notifications)
    // Appelée à chaque toggle pour une mise à jour instantanée dans Firestore
    // ─────────────────────────────────────────

    const handleTogglePreference = async (field: 'newsletter' | 'notifications', value: boolean) => {
        // Mise à jour de l'état local en premier (UI réactive)
        if (field === 'newsletter') setNewsletter(value);
        if (field === 'notifications') setNotifications(value);

        // MODE DÉMO : pas d'écriture Firestore
        if (isDemo || !user || user.uid === 'mock-123') return;

        try {
            const profileRef = doc(db, 'users', user.uid);
            await setDoc(profileRef, {
                [field]: value,
                updatedAt: serverTimestamp(),
            }, { merge: true });
        } catch (err) {
            console.error(`Erreur mise à jour préférence "${field}":`, err);
        }
    };

    // ─────────────────────────────────────────
    // Mise à jour de l'email
    // ─────────────────────────────────────────

    const handleCancelEditEmail = () => {
        setIsEditingEmail(false);
        setEmail(user?.email || '');
        setMessage(null);
    };

    const handleSaveEmail = async () => {
        if (!email || !user) return;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setMessage({ type: 'error', text: "Format d'email invalide." });
            return;
        }

        setLoading(true);
        setMessage(null);

        // MODE DÉMO
        if (isDemo) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            setMessage({ type: 'success', text: '(Mode Démo) Email mis à jour avec succès.' });
            setLoading(false);
            setIsEditingEmail(false);
            return;
        }

        try {
            await updateEmail(user, email);

            // Synchronisation de l'email dans Firestore aussi
            const profileRef = doc(db, 'users', user.uid);
            await setDoc(profileRef, { email, updatedAt: serverTimestamp() }, { merge: true });

            setMessage({ type: 'success', text: 'Votre email a été mis à jour avec succès.' });
            setIsEditingEmail(false);
        } catch (error: any) {
            console.error('Erreur mise à jour email:', error);
            if (error.code === 'auth/requires-recent-login') {
                setMessage({ type: 'error', text: 'Pour votre sécurité, veuillez vous déconnecter et vous reconnecter avant de modifier votre email.' });
            } else if (error.code === 'auth/email-already-in-use') {
                setMessage({ type: 'error', text: 'Cet email est déjà associé à un autre compte.' });
            } else {
                setMessage({ type: 'error', text: "Erreur lors de la mise à jour de l'email." });
            }
        } finally {
            setLoading(false);
        }
    };

    // ─────────────────────────────────────────
    // Réinitialisation du mot de passe
    // ─────────────────────────────────────────

    const handlePasswordReset = async () => {
        setLoading(true);
        setMessage(null);

        // MODE DÉMO
        if (isDemo) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            setMessage({ type: 'success', text: `(Mode Démo) Email de réinitialisation simulé pour ${email}` });
            setLoading(false);
            return;
        }

        if (!user || !user.email) return;

        try {
            await sendPasswordResetEmail(auth, user.email);
            setMessage({ type: 'success', text: `Email de réinitialisation envoyé à ${user.email}` });
        } catch (error) {
            console.error('Erreur envoi email reset:', error);
            setMessage({ type: 'error', text: "Erreur lors de l'envoi de l'email." });
        } finally {
            setLoading(false);
        }
    };

    // ─────────────────────────────────────────
    // Affichage
    // ─────────────────────────────────────────

    if (loadingProfile) {
        return <div className="p-8 text-center text-naaya-dark/60">Chargement du profil...</div>;
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8 w-full flex flex-col items-start md:items-center text-left md:text-center">

            {/* Badge Mode Démo */}
            {isDemo && (
                <div className="w-full px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm font-medium text-center">
                    ⚠️ Mode Démo — Connectez-vous pour sauvegarder vos données.
                </div>
            )}

            {/* Feedback Message */}
            {message && (
                <div className={`p-4 rounded-lg text-sm font-medium w-full ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {message.text}
                </div>
            )}

            {/* ── Informations Personnelles ── */}
            <section className="bg-white p-6 rounded-xl border border-black/5 shadow-sm w-full flex flex-col items-start md:items-center">
                <h3 className="text-xl font-bold text-naaya-dark mb-6 font-quicksand flex justify-start md:justify-center items-center gap-2">
                    <span className="material-symbols-outlined text-primary">person</span>
                    mes informations
                </h3>
                <form onSubmit={handleUpdateProfile} className="space-y-4 w-full flex flex-col items-start md:items-center">

                    {/* Prénom */}
                    <div className="w-full">
                        <label className="block text-sm font-medium text-naaya-dark/70 mb-1">Prénom</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-naaya-dark/30 text-[20px]">badge</span>
                            <input
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-black/10 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-naaya-dark"
                                placeholder="Prénom"
                            />
                        </div>
                    </div>

                    {/* Nom */}
                    <div className="w-full">
                        <label className="block text-sm font-medium text-naaya-dark/70 mb-1">Nom</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-naaya-dark/30 text-[20px]">badge</span>
                            <input
                                type="text"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-black/10 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-naaya-dark"
                                placeholder="Nom de famille"
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div className="w-full">
                        <label className="block text-sm font-medium text-naaya-dark/70 mb-1">Email</label>
                        <div className="relative flex items-center gap-3">
                            <div className="relative flex-1">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-naaya-dark/30 text-[20px]">mail</span>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={!isEditingEmail}
                                    className={`w-full pl-10 pr-4 py-2 rounded-lg border focus:outline-none transition-colors ${isEditingEmail
                                        ? 'border-primary/50 bg-white ring-1 ring-primary/50 text-naaya-dark'
                                        : 'border-black/5 bg-black/5 text-naaya-dark/50 cursor-not-allowed'
                                        }`}
                                />
                            </div>

                            {!isEditingEmail ? (
                                <button
                                    type="button"
                                    onClick={() => setIsEditingEmail(true)}
                                    className="p-2 text-naaya-dark/50 hover:text-primary hover:bg-primary/5 rounded-full transition-all"
                                    title="Modifier l'email"
                                >
                                    <span className="material-symbols-outlined">edit</span>
                                </button>
                            ) : (
                                <div className="flex justify-start md:justify-center items-center gap-2 animate-fade-in w-full">
                                    <button
                                        type="button"
                                        onClick={handleSaveEmail}
                                        disabled={loading}
                                        className="bg-naaya-dark hover:bg-naaya-dark/90 text-white text-sm font-bold py-2 px-4 rounded-lg shadow-sm transition-all"
                                    >
                                        Enregistrer
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCancelEditEmail}
                                        disabled={loading}
                                        className="text-naaya-dark/60 hover:text-naaya-dark py-2 px-3 text-sm font-bold transition-colors"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bouton Sauvegarder */}
                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-primary hover:bg-primary/90 text-white font-bold py-2 px-6 rounded-full transition-all shadow-md shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                        </button>
                    </div>
                </form>
            </section>

            {/* ── Sécurité ── */}
            <section className="bg-white p-6 rounded-xl border border-black/5 shadow-sm w-full flex flex-col items-start md:items-center">
                <h3 className="text-xl font-bold text-naaya-dark mb-4 font-quicksand flex justify-start md:justify-center items-center gap-2">
                    <span className="material-symbols-outlined text-primary">security</span>
                    sécurité
                </h3>
                <div className="flex flex-col items-start md:items-center justify-center gap-4 text-left md:text-center">
                    <div>
                        <p className="font-medium text-naaya-dark">Mot de passe</p>
                        <p className="text-sm text-naaya-dark/60">Vous recevrez un email pour modifier votre mot de passe.</p>
                    </div>
                    <button
                        onClick={handlePasswordReset}
                        disabled={loading}
                        className="text-primary hover:bg-primary/5 border border-primary/20 font-bold py-2 px-4 rounded-full transition-colors text-sm"
                    >
                        Réinitialiser mon mot de passe
                    </button>
                </div>
            </section>

            {/* ── Préférences — connectées à Firestore ── */}
            <section className="bg-white p-6 rounded-xl border border-black/5 shadow-sm w-full flex flex-col items-start md:items-center">
                <h3 className="text-xl font-bold text-naaya-dark mb-4 font-quicksand flex justify-start md:justify-center items-center gap-2">
                    <span className="material-symbols-outlined text-primary">tune</span>
                    préférences
                </h3>
                <div className="space-y-6 w-full flex flex-col items-start md:items-center">

                    {/* Toggle Newsletter */}
                    <div className="flex flex-col items-start md:items-center gap-3 text-left md:text-center w-full">
                        <div>
                            <p className="font-medium text-naaya-dark">Newsletter naaya</p>
                            <p className="text-sm text-naaya-dark/60">Recevoir les actualités et nouvelles histoires.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={newsletter}
                                // onChange déclenche la sauvegarde dans Firestore immédiatement
                                onChange={(e) => handleTogglePreference('newsletter', e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                    </div>

                    {/* Toggle Notifications */}
                    <div className="flex flex-col items-start md:items-center gap-3 text-left md:text-center pt-2 w-full">
                        <div>
                            <p className="font-medium text-naaya-dark">Notifications</p>
                            <p className="text-sm text-naaya-dark/60">Être alerté des mises à jour importantes.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={notifications}
                                // onChange déclenche la sauvegarde dans Firestore immédiatement
                                onChange={(e) => handleTogglePreference('notifications', e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                    </div>
                </div>
            </section>

            {/* ── Zone de Danger ── */}
            <section className="p-6 rounded-xl border border-red-100 bg-red-50/50 w-full flex flex-col items-start md:items-center text-left md:text-center">
                <h3 className="text-lg font-bold text-red-600 mb-2 font-quicksand flex justify-start md:justify-center items-center gap-2">
                    <span className="material-symbols-outlined">warning</span>
                    zone de danger
                </h3>
                <div className="flex flex-col items-start md:items-center justify-center gap-4">
                    <p className="text-sm text-red-800/70">
                        La suppression de votre compte est irréversible. Toutes vos données seront perdues.
                    </p>
                    <button className="text-red-600 hover:text-red-700 hover:underline text-sm font-bold transition-colors">
                        Supprimer mon compte
                    </button>
                </div>
            </section>

        </div>
    );
}
