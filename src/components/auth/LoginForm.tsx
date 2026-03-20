"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithRedirect,
    getRedirectResult,
    GoogleAuthProvider,
    User
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

// ────────────────────────────────────────────────────────────────────────────
// Utilitaires
// ────────────────────────────────────────────────────────────────────────────

// Instanciation du provider Google UNE SEULE FOIS, hors du cycle de rendu
const googleProvider = new GoogleAuthProvider();

/** Crée ou met à jour le document utilisateur dans Firestore */
const saveUserToFirestore = async (user: User, provider: 'email' | 'google') => {
    try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
            // Première connexion : créer le document complet
            // On stocke displayName et photoURL tels quels (fournis par Google)
            await setDoc(userRef, {
                uid: user.uid,
                email: user.email ?? '',
                displayName: user.displayName ?? '',
                photoURL: user.photoURL ?? '',
                authProvider: provider,
                createdAt: serverTimestamp()
            }, { merge: true });
        } else if (provider === 'google') {
            // Reconnexion Google : mettre à jour email, displayName et photoURL
            await setDoc(userRef, {
                email: user.email ?? '',
                displayName: user.displayName ?? '',
                photoURL: user.photoURL ?? '',
                updatedAt: serverTimestamp()
            }, { merge: true });
        }
    } catch (error) {
        console.error("Erreur critique lors de l'enregistrement Firestore:", error);
        throw error;
    }
};

// ────────────────────────────────────────────────────────────────────────────
// Composant LoginForm
// ────────────────────────────────────────────────────────────────────────────

import { toast } from 'sonner';

const LoginForm: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    // Capture le résultat du signInWithRedirect après le retour de Google
    useEffect(() => {
        const handleRedirectResult = async () => {
            try {
                const result = await getRedirectResult(auth);
                if (result) {
                    // L'utilisateur revient d'un redirect Google réussi
                    await saveUserToFirestore(result.user, 'google');
                    toast.success("Heureux de vous revoir !");
                    router.push('/dashboard');
                }
            } catch (err: any) {
                console.error("Erreur getRedirectResult:", err.code, err.message);
                const msg = "La connexion avec Google a échoué. Réessayez.";
                setError(msg);
                toast.error(msg);
            }
        };

        handleRedirectResult();
    }, [router]);

    // ── Connexion / Inscription par email ──────────────────────────────────

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            let userCredential;
            if (isLogin) {
                userCredential = await signInWithEmailAndPassword(auth, email, password);
                toast.success("Authentification réussie !");
            } else {
                userCredential = await createUserWithEmailAndPassword(auth, email, password);
                toast.success("Bienvenue parmi nous !");
            }
            await saveUserToFirestore(userCredential.user, 'email');
            router.push('/dashboard');
        } catch (err: any) {
            console.error(err);
            let msg = "Une erreur est survenue. Réessayez.";
            if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
                msg = "Email ou mot de passe incorrect.";
            } else if (err.code === 'auth/email-already-in-use') {
                msg = "Cet email est déjà utilisé.";
            } else if (err.code === 'auth/weak-password') {
                msg = "Le mot de passe doit contenir au moins 6 caractères.";
            }
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    // ── Connexion via Google (Redirect — plus fiable que Popup en production) ──

    const handleGoogleLogin = async () => {
        setError(null);
        setLoading(true);
        try {
            // La page sera redirigée vers Google, puis recharge sur /connexion
            // getRedirectResult() dans le useEffect capturera le résultat
            await signInWithRedirect(auth, googleProvider);
        } catch (err: any) {
            console.error("Erreur signInWithRedirect:", err.code, err.message);
            const msg = "La connexion avec Google a échoué. Réessayez.";
            setError(msg);
            toast.error(msg);
            setLoading(false);
        }
    };

    // ────────────────────────────────────────────────────────────────────────
    // Rendu
    // ────────────────────────────────────────────────────────────────────────

    return (
        <div className="w-full max-w-[480px] font-body bg-naaya-cream text-naaya-dark">
            {/* Main Auth Card */}
            <div className="bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] p-8 md:p-10">

                {/* Header */}
                <header className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2 text-primary">
                        <div className="size-8 text-naaya-terracotta">
                            <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z"></path>
                            </svg>
                        </div>
                        <h2 className="text-naaya-dark text-2xl font-bold font-quicksand tracking-tight leading-none">naaya</h2>
                    </div>
                    {/* Le lien Retour Boutique pointe vers /boutique (ou # si pas encore défini) */}
                    <Link href="/boutique" className="text-naaya-dark/60 hover:text-naaya-terracotta transition-colors text-sm font-semibold flex items-center gap-1 group">
                        <span className="text-sm transition-transform group-hover:-translate-x-1">←</span>
                        Retour à la boutique
                    </Link>
                </header>

                {/* Auth Toggle */}
                <div className="bg-accent-sand rounded-full p-1 flex mb-8">
                    <button
                        onClick={() => { setIsLogin(true); setError(null); }}
                        className={`flex-1 py-2.5 px-4 rounded-full text-sm font-bold transition-all font-quicksand ${isLogin ? 'bg-naaya-dark text-white' : 'text-naaya-dark hover:bg-white/20'}`}
                        type="button"
                    >
                        Se connecter
                    </button>
                    <button
                        onClick={() => { setIsLogin(false); setError(null); }}
                        className={`flex-1 py-2.5 px-4 rounded-full text-sm font-bold transition-all font-quicksand ${!isLogin ? 'bg-naaya-dark text-white' : 'text-naaya-dark hover:bg-white/20'}`}
                        type="button"
                    >
                        S'inscrire
                    </button>
                </div>

                {/* Titles */}
                <div className="text-center mb-8">
                    <h1 className="font-quicksand text-3xl font-bold text-naaya-dark mb-3">
                        {isLogin ? "Heureux de vous revoir !" : "Bienvenue chez naaya !"}
                    </h1>
                    <p className="text-naaya-dark/70 leading-relaxed">
                        {isLogin ? "Accédez à vos histoires et gérez votre boîte naaya." : "Créez votre compte pour commencer l'aventure."}
                    </p>
                </div>

                {/* Social Auth */}
                <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-3 py-3.5 px-6 bg-white border border-zinc-200 rounded-full text-naaya-dark font-bold text-sm transition-all hover:bg-zinc-50 mb-6 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    <svg height="20" viewBox="0 0 24 24" width="20" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                    </svg>
                    <span>Continuer avec Google</span>
                </button>

                {/* Divider */}
                <div className="flex items-center gap-4 mb-8">
                    <div className="flex-1 h-px bg-zinc-200"></div>
                    <span className="text-naaya-dark/40 text-xs font-semibold uppercase tracking-wider">ou avec votre email</span>
                    <div className="flex-1 h-px bg-zinc-200"></div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-600 text-sm text-center font-bold">
                        {error}
                    </div>
                )}

                {/* Form */}
                <form className="space-y-4 mb-6" onSubmit={handleSubmit}>
                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-naaya-dark ml-1">Email</label>
                        <input
                            className="w-full bg-white border-2 border-accent-sand rounded-[12px] px-4 py-3 text-naaya-dark placeholder:text-zinc-400 focus:border-naaya-terracotta focus:ring-0 outline-none transition-all"
                            placeholder="votre@email.com"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-sm font-bold text-naaya-dark ml-1">Mot de passe</label>
                        <div className="relative">
                            <input
                                className="w-full bg-white border-2 border-accent-sand rounded-[12px] px-4 py-3 text-naaya-dark placeholder:text-zinc-400 focus:border-naaya-terracotta focus:ring-0 outline-none transition-all"
                                placeholder="••••••••"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-naaya-dark/40 hover:text-naaya-terracotta transition-colors" type="button">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-bold py-4 rounded-full font-quicksand text-lg shadow-lg shadow-naaya-terracotta/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? "Chargement..." : (isLogin ? "C'est parti !" : "Créer mon compte")}
                    </button>
                    {!isLogin && (
                        <p className="text-center mt-4 text-naaya-dark/50 text-base md:text-lg">
                            En vous inscrivant, vous acceptez nos <a href="#" className="font-bold text-naaya-terracotta hover:underline">Conditions d'Utilisation</a>
                        </p>
                    )}
                </form>

                <div className="text-center">
                    <a className="text-naaya-terracotta hover:text-naaya-terracotta/80 font-bold text-sm underline underline-offset-4" href="#">
                        Mot de passe oublié ?
                    </a>
                </div>
            </div>

            {/* Footer Help */}
            <p className="text-center mt-8 text-naaya-dark/50 text-sm">
                Besoin d'aide ? <a className="font-bold hover:text-naaya-terracotta transition-colors" href="#">Contactez le support</a>
            </p>
        </div>
    );
};

export default LoginForm;
