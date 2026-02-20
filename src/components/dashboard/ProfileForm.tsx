"use client";

import React, { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { updateProfile, sendPasswordResetEmail, updateEmail, User } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export default function ProfileForm() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [isEditingEmail, setIsEditingEmail] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Preferences state (Visual only for now)
    const [newsletter, setNewsletter] = useState(true);
    const [notifications, setNotifications] = useState(true);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                setDisplayName(currentUser.displayName || '');
                setEmail(currentUser.email || '');
            } else {
                // FALLBACK: Use Mock Data for UI Dev/Demo if not logged in
                // This prevents the redirect loop and allows checking the UI
                console.log("No user logged in, using Mock Data for Profile UI");
                const mockUser = {
                    uid: "mock-123",
                    email: "client@naaya.com",
                    displayName: "Client naaya",
                    emailVerified: true,
                } as User; // Casting ensures it fits the type for basic display

                setUser(mockUser);
                setDisplayName(mockUser.displayName || '');
                setEmail(mockUser.email || '');
            }
        });
        return () => unsubscribe();
    }, [router]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        // Mock Update for Demo
        await new Promise(resolve => setTimeout(resolve, 1000));
        if (user?.email === "client@naaya.com") {
            setMessage({ type: 'success', text: '(Mode Démo) Profil mis à jour avec succès.' });
            setLoading(false);
            return;
        }

        if (!user) return;

        try {
            await updateProfile(user, { displayName });
            setMessage({ type: 'success', text: 'Profil mis à jour avec succès.' });
        } catch (error) {
            console.error("Error updating profile:", error);
            setMessage({ type: 'error', text: 'Erreur lors de la mise à jour du profil.' });
        } finally {
            setLoading(false);
        }
    };
    const handleCancelEditEmail = () => {
        setIsEditingEmail(false);
        setEmail(user?.email || '');
        setMessage(null);
    };

    const handleSaveEmail = async () => {
        if (!email || !user) return;

        // Basic Validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setMessage({ type: 'error', text: 'Format d\'email invalide.' });
            return;
        }

        setLoading(true);
        setMessage(null);

        // Mock Update for Demo
        if (user.uid === "mock-123") {
            await new Promise(resolve => setTimeout(resolve, 1000));
            setMessage({ type: 'success', text: '(Mode Démo) Email mis à jour avec succès.' });
            setLoading(false);
            setIsEditingEmail(false);
            return;
        }

        try {
            await updateEmail(user, email);
            setMessage({ type: 'success', text: 'Votre email a été mis à jour avec succès.' });
            setIsEditingEmail(false);
        } catch (error: any) {
            console.error("Error updating email:", error);
            if (error.code === 'auth/requires-recent-login') {
                setMessage({
                    type: 'error',
                    text: 'Pour votre sécurité, veuillez vous déconnecter et vous reconnecter avant de modifier votre email.'
                });
            } else if (error.code === 'auth/email-already-in-use') {
                setMessage({ type: 'error', text: 'Cet email est déjà associé à un autre compte.' });
            } else {
                setMessage({ type: 'error', text: 'Erreur lors de la mise à jour de l\'email.' });
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordReset = async () => {
        setLoading(true);
        setMessage(null);

        // Simulating API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        if (user?.email === "client@naaya.com") {
            setMessage({ type: 'success', text: `(Mode Démo) Email de réinitialisation simulé pour ${user.email}` });
            setLoading(false);
            return;
        }

        if (!user || !user.email) return;

        try {
            await sendPasswordResetEmail(auth, user.email);
            setMessage({ type: 'success', text: `Email de réinitialisation envoyé à ${user.email}` });
        } catch (error) {
            console.error("Error sending reset email:", error);
            setMessage({ type: 'error', text: 'Erreur lors de l\'envoi de l\'email.' });
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return <div className="p-8 text-center text-naaya-dark/60">Chargement du profil...</div>;
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8 w-full flex flex-col items-start md:items-center text-left md:text-center">

            {/* Feedback Message */}
            {message && (
                <div className={`p-4 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {message.text}
                </div>
            )}

            {/* Personal Info Section */}
            <section className="bg-white p-6 rounded-xl border border-black/5 shadow-sm w-full flex flex-col items-start md:items-center">
                <h3 className="text-xl font-bold text-naaya-dark mb-6 font-quicksand flex justify-start md:justify-center items-center gap-2">
                    <span className="material-symbols-outlined text-primary">person</span>
                    mes informations
                </h3>
                <form onSubmit={handleUpdateProfile} className="space-y-4 w-full flex flex-col items-start md:items-center">
                    <div className="w-full">
                        <label className="block text-sm font-medium text-naaya-dark/70 mb-1">Nom complet</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-naaya-dark/30 text-[20px]">badge</span>
                            <input
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-black/10 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-naaya-dark"
                                placeholder="Prénom et Nom"
                            />
                        </div>
                    </div>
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

            {/* Security Section */}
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

            {/* Preferences Section */}
            <section className="bg-white p-6 rounded-xl border border-black/5 shadow-sm w-full flex flex-col items-start md:items-center">
                <h3 className="text-xl font-bold text-naaya-dark mb-4 font-quicksand flex justify-start md:justify-center items-center gap-2">
                    <span className="material-symbols-outlined text-primary">tune</span>
                    préférences
                </h3>
                <div className="space-y-6 w-full flex flex-col items-start md:items-center">
                    <div className="flex flex-col items-start md:items-center gap-3 text-left md:text-center w-full">
                        <div>
                            <p className="font-medium text-naaya-dark">Newsletter naaya</p>
                            <p className="text-sm text-naaya-dark/60">Recevoir les actualités et nouvelles histoires.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" checked={newsletter} onChange={() => setNewsletter(!newsletter)} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                    </div>
                    <div className="flex flex-col items-start md:items-center gap-3 text-left md:text-center pt-2 w-full">
                        <div>
                            <p className="font-medium text-naaya-dark">Notifications</p>
                            <p className="text-sm text-naaya-dark/60">Être alerté des mises à jour importantes.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" checked={notifications} onChange={() => setNotifications(!notifications)} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                    </div>
                </div>
            </section>

            {/* Danger Zone */}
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
