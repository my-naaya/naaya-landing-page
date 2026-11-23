"use client";

// =============================================
// Composant LoginForm — Connexion / Inscription / Mot de passe oublié / Lien d'invitation
// =============================================
// Gère 4 modes via un state interne :
//   1. "login"    — Se connecter (email/mdp ou Google)
//   2. "register" — Créer un compte (email/mdp ou Google)
//   3. "forgot"   — Réinitialiser le mot de passe
//   4. "invite"   — Accès invité via lien d'invitation (sans compte)
//
// Sécurité :
//   - Gestion complète des erreurs Firebase Auth
//   - Le paramètre ?redirect= ne supporte que les URL relatives
//   - Spinners indépendants pour email et Google
//   - Le mode invite est invisible pour les visiteurs normaux (affiché seulement si ?mode=invite)
// =============================================

import React, { useState, Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    sendPasswordResetEmail,
    GoogleAuthProvider,
    User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createUserProfileIfNotExistsAction } from "@/actions/profile";
import { GuestInvitePanel } from "@/components/auth/GuestInvitePanel";

// ────────────────────────────────────────────────────────────────────────────
// Utilitaires
// ────────────────────────────────────────────────────────────────────────────

// Instanciation du provider Google UNE SEULE FOIS, hors du cycle de rendu
const googleProvider = new GoogleAuthProvider();

/** Crée ou met à jour le document utilisateur dans Firestore */
const saveUserToFirestore = async (
    user: User,
    provider: "email" | "google",
    additionalData?: { firstName?: string; lastName?: string }
) => {
    try {
        const idToken = await user.getIdToken();
        const result = await createUserProfileIfNotExistsAction(idToken, user.email || "", provider, additionalData);
        if (!result.success) {
            throw new Error(result.error);
        }
    } catch (error) {
        console.error("Erreur critique lors de l'enregistrement Firestore:", error);
        throw error;
    }
};

/**
 * Traduit un code d'erreur Firebase Auth en message clair en français.
 * Chaque code est géré individuellement pour un UX optimal.
 */
function getFirebaseErrorMessage(code: string): string {
    switch (code) {
        // ── Erreurs de connexion ──
        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
            return "Email ou mot de passe incorrect.";

        // ── Erreurs d'inscription ──
        case "auth/email-already-in-use":
            return "Un compte existe déjà avec cet email. Connecte-toi plutôt ou réinitialise ton mot de passe.";
        case "auth/weak-password":
            return "Ton mot de passe doit contenir au moins 6 caractères.";
        case "auth/invalid-email":
            return "L'adresse email n'est pas valide.";

        // ── Erreurs réseau ──
        case "auth/network-request-failed":
            return "Problème de connexion. Vérifie ta connexion internet et réessaie.";

        // ── Erreurs Google (popup) ──
        case "auth/popup-closed-by-user":
        case "auth/cancelled-popup-request":
            // Action volontaire → pas de message intrusif
            return "";
        case "auth/popup-blocked":
            return "La fenêtre Google a été bloquée par ton navigateur. Autorise les popups pour my-naaya.com et réessaie.";
        case "auth/operation-not-allowed":
            return "La connexion Google n'est pas activée. Contacte le support.";
        case "auth/unauthorized-domain":
            return "Ce domaine n'est pas autorisé pour la connexion Google. Contacte le support.";
        case "auth/internal-error":
            return "Erreur interne Firebase. Réessaie dans quelques instants.";
        case "auth/too-many-requests":
            return "Trop de tentatives. Attends quelques minutes avant de réessayer.";

        // ── Cas par défaut ──
        default:
            return `Une erreur est survenue (${code}). Réessaie dans quelques instants.`;
    }
}

// ────────────────────────────────────────────────────────────────────────────
// Icône Google SVG (réutilisable)
// ────────────────────────────────────────────────────────────────────────────
function GoogleIcon() {
    return (
        <svg height="20" viewBox="0 0 24 24" width="20" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
            />
            <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
            />
            <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                fill="#FBBC05"
            />
            <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
            />
        </svg>
    );
}

// ────────────────────────────────────────────────────────────────────────────
// Composant interne (nécessite d'être dans un <Suspense> pour useSearchParams)
// ────────────────────────────────────────────────────────────────────────────

/**
 * Les 4 modes du formulaire d'authentification :
 * - "login"    : Connexion par email ou Google
 * - "register" : Inscription par email ou Google
 * - "forgot"   : Réinitialisation du mot de passe
 * - "invite"   : Accès invité via lien d'invitation (sans compte requis)
 */
type FormMode = "login" | "register" | "forgot" | "invite";

function LoginFormContent() {
    // ── States ──
    const [formMode, setFormMode] = useState<FormMode>("login");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    // Spinners indépendants pour les deux boutons
    const [isLoadingEmail, setIsLoadingEmail] = useState(false);
    const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);

    const router = useRouter();
    const searchParams = useSearchParams();

    // ── Redirection sécurisée ──
    // On n'accepte que les URL relatives internes commençant par un seul "/"
    // pour empêcher les attaques par redirection ouverte (Open Redirect / hameçonnage).
    const rawRedirect = searchParams.get("redirect");
    const isSafeRelativeUrl = (url: string | null): url is string => {
        if (!url) return false;
        // Doit commencer par "/" mais pas "//" ni "/\" pour interdire les chemins externes
        return (
            url.startsWith("/") &&
            !url.startsWith("//") &&
            !url.startsWith("/\\") &&
            !url.includes("://")
        );
    };
    const redirectTo = isSafeRelativeUrl(rawRedirect) ? rawRedirect : "/dashboard";

    // ── Paramètres du mode invitation ──
    // Lecture du token et du mode depuis l'URL (?mode=invite&token=abc123)
    const inviteToken = searchParams.get("token") || "";
    const modeParam = searchParams.get("mode");

    // Détection automatique du mode invitation au montage
    // Le mode "invite" est activé si et seulement si ?mode=invite est dans l'URL.
    // Les visiteurs normaux (/connexion sans paramètre) ne voient jamais cet onglet.
    useEffect(() => {
        if (modeParam === "invite") {
            setFormMode("invite");
        }
    }, [modeParam]);

    // ── Changement de mode (réinitialise l'erreur) ──
    const switchMode = (mode: FormMode) => {
        setFormMode(mode);
        setError(null);
    };

    // ── Handler : Connexion / Inscription par email ──
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoadingEmail(true);

        try {
            let userCredential;
            if (formMode === "login") {
                userCredential = await signInWithEmailAndPassword(auth, email, password);
                toast.success("Authentification réussie !");
            } else {
                userCredential = await createUserWithEmailAndPassword(auth, email, password);
                toast.success("Bienvenue parmi nous !");
            }
            await saveUserToFirestore(userCredential.user, "email", { firstName, lastName });
            router.push(redirectTo);
        } catch (err: unknown) {
            const firebaseErr = err as { code?: string };
            const msg = getFirebaseErrorMessage(firebaseErr.code || "");
            setError(msg);
            toast.error(msg);
        } finally {
            setIsLoadingEmail(false);
        }
    };

    // ── Handler : Connexion via Google (Popup) ──
    // signInWithPopup ouvre une petite fenêtre Google sans quitter la page.
    // C'est la méthode recommandée pour les sites statiques (pas de redirection complexe).
    const handleGoogleLogin = async () => {
        setError(null);
        setIsLoadingGoogle(true);
        try {
            const result = await signInWithPopup(auth, googleProvider);
            await saveUserToFirestore(result.user, "google");
            toast.success("Heureux de vous revoir !");
            router.push(redirectTo);
        } catch (err: unknown) {
            const firebaseErr = err as { code?: string; message?: string };
            // Log complet pour diagnostic — visible dans la console du navigateur (F12)
            console.error("[Auth Google] Code d'erreur Firebase:", firebaseErr.code);
            console.error("[Auth Google] Message complet:", firebaseErr.message);
            const msg = getFirebaseErrorMessage(firebaseErr.code || "");
            if (msg) {
                setError(msg);
                toast.error(msg);
            }
        } finally {
            setIsLoadingGoogle(false);
        }
    };

    // ── Handler : Mot de passe oublié ──
    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoadingEmail(true);

        try {
            await sendPasswordResetEmail(auth, email);
            toast.success(`Un email de réinitialisation a été envoyé à ${email}. Vérifie ta boîte mail.`);
            // Retour au formulaire de connexion après succès
            setFormMode("login");
            setPassword("");
        } catch (err: unknown) {
            const firebaseErr = err as { code?: string };
            const msg = getFirebaseErrorMessage(firebaseErr.code || "");
            setError(msg);
            toast.error(msg);
        } finally {
            setIsLoadingEmail(false);
        }
    };

    // ── Blocage global des boutons pendant un chargement ──
    const isAnyLoading = isLoadingEmail || isLoadingGoogle;

    // ────────────────────────────────────────────────────────────────────────
    // Rendu — Mode "Invitation" (parcours invité sans compte)
    // ────────────────────────────────────────────────────────────────────────
    // Affiché uniquement si l'URL contient ?mode=invite
    // L'onglet est invisible pour les visiteurs normaux arrivant sur /connexion
    // ────────────────────────────────────────────────────────────────────────
    if (formMode === "invite") {
        return (
            <div className="w-full max-w-[480px] font-body bg-naaya-cream text-naaya-dark">
                <div className="bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] p-8 md:p-10">
                    {/* Header */}
                    <header className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-2 text-primary">
                            <div className="size-8 text-naaya-terracotta">
                                <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z" />
                                </svg>
                            </div>
                            <h2 className="text-naaya-dark text-2xl font-bold font-quicksand tracking-tight leading-none">
                                naaya
                            </h2>
                        </div>
                        <Link
                            href="/boutique"
                            className="text-naaya-dark/60 hover:text-naaya-terracotta transition-colors text-sm font-semibold flex items-center gap-1 group"
                        >
                            <span className="text-sm transition-transform group-hover:-translate-x-1">←</span>
                            Retour à la boutique
                        </Link>
                    </header>

                    {/* Toggle : les 3 onglets (Se connecter / S'inscrire / Invitation) */}
                    <div className="bg-accent-sand rounded-full p-1 flex mb-8">
                        <button
                            onClick={() => switchMode("login")}
                            className="flex-1 py-2.5 px-4 rounded-full text-sm font-bold transition-all font-quicksand text-naaya-dark hover:bg-white/20"
                            type="button"
                        >
                            Se connecter
                        </button>
                        <button
                            onClick={() => switchMode("register")}
                            className="flex-1 py-2.5 px-4 rounded-full text-sm font-bold transition-all font-quicksand text-naaya-dark hover:bg-white/20"
                            type="button"
                        >
                            S&apos;inscrire
                        </button>
                        {/* Onglet Invitation — visible uniquement en mode invite */}
                        <button
                            className="flex-1 py-2.5 px-4 rounded-full text-sm font-bold transition-all font-quicksand bg-naaya-dark text-white whitespace-nowrap"
                            type="button"
                            aria-current="page"
                            disabled
                        >
                            🎙️ Invitation
                        </button>
                    </div>

                    {/* Panneau Invitation — gère ses propres états (loading, valid, etc.) */}
                    <GuestInvitePanel token={inviteToken} />
                </div>

                {/* Footer aide */}
                <p className="text-center mt-8 text-naaya-dark/50 text-sm">
                    Besoin d&apos;aide ?{" "}
                    <Link href="/contact" className="font-bold hover:text-naaya-terracotta transition-colors">
                        Contactez le support
                    </Link>
                </p>
            </div>
        );
    }

    // ────────────────────────────────────────────────────────────────────────
    // Rendu — Mode "Mot de passe oublié"
    // ────────────────────────────────────────────────────────────────────────
    if (formMode === "forgot") {
        return (
            <div className="w-full max-w-[480px] font-body bg-naaya-cream text-naaya-dark">
                <div className="bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] p-8 md:p-10">
                    {/* Header */}
                    <header className="flex items-center gap-2 text-primary mb-8">
                        <div className="size-8 text-naaya-terracotta">
                            <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z" />
                            </svg>
                        </div>
                        <h2 className="text-naaya-dark text-2xl font-bold font-quicksand tracking-tight leading-none">
                            naaya
                        </h2>
                    </header>

                    {/* Titre */}
                    <div className="text-center mb-8">
                        <h1 className="font-quicksand text-3xl font-bold text-naaya-dark mb-3">
                            Mot de passe oublié
                        </h1>
                        <p className="text-naaya-dark/70 leading-relaxed">
                            Entre ton email et nous t&apos;enverrons un lien pour réinitialiser ton mot de passe.
                        </p>
                    </div>

                    {/* Message d'erreur inline */}
                    {error && (
                        <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-600 text-sm text-center font-bold">
                            {error}
                        </div>
                    )}

                    {/* Formulaire */}
                    <form className="space-y-4 mb-6" onSubmit={handleForgotPassword}>
                        <div className="space-y-1 text-left">
                            <label htmlFor="forgot-email" className="block text-sm font-semibold text-naaya-dark/85">
                                Email
                            </label>
                            <Input
                                id="forgot-email"
                                type="email"
                                placeholder="votre@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={isLoadingEmail}
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="default"
                            size="lg"
                            disabled={isLoadingEmail}
                            className="w-full mt-4 font-quicksand"
                        >
                            {isLoadingEmail ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="animate-spin h-4 w-4 border-2 border-white/20 border-t-white rounded-full" />
                                    Envoi en cours...
                                </span>
                            ) : (
                                "Envoyer le lien"
                            )}
                        </Button>
                    </form>

                    {/* Retour à la connexion */}
                    <div className="text-center">
                        <button
                            type="button"
                            onClick={() => switchMode("login")}
                            className="text-naaya-terracotta hover:text-naaya-terracotta/80 font-bold text-sm underline underline-offset-4"
                        >
                            ← Retour à la connexion
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // ────────────────────────────────────────────────────────────────────────
    // Rendu — Modes "login" et "register"
    // ────────────────────────────────────────────────────────────────────────
    const isLogin = formMode === "login";

    return (
        <div className="w-full max-w-[480px] font-body bg-naaya-cream text-naaya-dark">
            {/* Carte principale */}
            <div className="bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] p-8 md:p-10">
                {/* Header avec logo et lien retour */}
                <header className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2 text-primary">
                        <div className="size-8 text-naaya-terracotta">
                            <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z" />
                            </svg>
                        </div>
                        <h2 className="text-naaya-dark text-2xl font-bold font-quicksand tracking-tight leading-none">
                            naaya
                        </h2>
                    </div>
                    <Link
                        href="/boutique"
                        className="text-naaya-dark/60 hover:text-naaya-terracotta transition-colors text-sm font-semibold flex items-center gap-1 group"
                    >
                        <span className="text-sm transition-transform group-hover:-translate-x-1">←</span>
                        Retour à la boutique
                    </Link>
                </header>

                {/* Toggle Connexion / Inscription (seulement 2 onglets en mode normal) */}
                <div className="bg-accent-sand rounded-full p-1 flex mb-8">
                    <button
                        onClick={() => switchMode("login")}
                        className={`flex-1 py-2.5 px-4 rounded-full text-sm font-bold transition-all font-quicksand ${
                            isLogin ? "bg-naaya-dark text-white" : "text-naaya-dark hover:bg-white/20"
                        }`}
                        type="button"
                    >
                        Se connecter
                    </button>
                    <button
                        onClick={() => switchMode("register")}
                        className={`flex-1 py-2.5 px-4 rounded-full text-sm font-bold transition-all font-quicksand ${
                            !isLogin ? "bg-naaya-dark text-white" : "text-naaya-dark hover:bg-white/20"
                        }`}
                        type="button"
                    >
                        S&apos;inscrire
                    </button>
                </div>

                {/* Titres dynamiques */}
                <div className="text-center mb-8">
                    <h1 className="font-quicksand text-3xl font-bold text-naaya-dark mb-3">
                        {isLogin ? "Heureux de vous revoir !" : "Bienvenue chez naaya !"}
                    </h1>
                    <p className="text-naaya-dark/70 leading-relaxed">
                        {isLogin
                            ? "Accédez à vos histoires et gérez votre boîte naaya."
                            : "Créez votre compte pour commencer l'aventure."}
                    </p>
                </div>

                {/* ── Bouton Google (variant secondary = vert naaya) ── */}
                <Button
                    variant="secondary"
                    size="lg"
                    disabled={isAnyLoading}
                    onClick={handleGoogleLogin}
                    className="w-full mb-6 font-quicksand"
                >
                    {isLoadingGoogle ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="animate-spin h-4 w-4 border-2 border-naaya-dark/20 border-t-naaya-dark rounded-full" />
                            Connexion en cours...
                        </span>
                    ) : (
                        <>
                            <GoogleIcon />
                            <span>Continuer avec Google</span>
                        </>
                    )}
                </Button>

                {/* Séparateur "ou avec votre email" */}
                <div className="flex items-center gap-4 mb-8">
                    <div className="flex-1 h-px bg-zinc-200" />
                    <span className="text-naaya-dark/40 text-xs font-semibold uppercase tracking-wider">
                        ou avec votre email
                    </span>
                    <div className="flex-1 h-px bg-zinc-200" />
                </div>

                {/* Message d'erreur inline */}
                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-600 text-sm text-center font-bold">
                        {error}
                    </div>
                )}

                {/* ── Formulaire Email / Mot de passe ── */}
                <form className="space-y-4 mb-6 text-left" onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="flex gap-4">
                            <div className="flex-1 space-y-1">
                                <label htmlFor="auth-firstname" className="block text-sm font-semibold text-naaya-dark/85">
                                    Prénom
                                </label>
                                <Input
                                    id="auth-firstname"
                                    type="text"
                                    placeholder="Jean"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    required
                                    disabled={isAnyLoading}
                                    className="w-full"
                                />
                            </div>
                            <div className="flex-1 space-y-1">
                                <label htmlFor="auth-lastname" className="block text-sm font-semibold text-naaya-dark/85">
                                    Nom
                                </label>
                                <Input
                                    id="auth-lastname"
                                    type="text"
                                    placeholder="Dupont"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    required
                                    disabled={isAnyLoading}
                                    className="w-full"
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-1">
                        <label htmlFor="auth-email" className="block text-sm font-semibold text-naaya-dark/85">
                            Email
                        </label>
                        <Input
                            id="auth-email"
                            type="email"
                            placeholder="votre@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={isAnyLoading}
                        />
                    </div>

                    <div className="space-y-1">
                        <label htmlFor="auth-password" className="block text-sm font-semibold text-naaya-dark/85">
                            Mot de passe
                        </label>
                        <Input
                            id="auth-password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={isAnyLoading}
                        />
                    </div>

                    {/* Bouton de soumission (variant default = terracotta) */}
                    <Button
                        type="submit"
                        variant="default"
                        size="lg"
                        disabled={isAnyLoading}
                        className="w-full mt-4 font-quicksand"
                    >
                        {isLoadingEmail ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="animate-spin h-4 w-4 border-2 border-white/20 border-t-white rounded-full" />
                                Chargement...
                            </span>
                        ) : (
                            isLogin ? "C'est parti !" : "Créer mon compte"
                        )}
                    </Button>

                    {/* Mention CGU visible uniquement en mode inscription */}
                    {!isLogin && (
                        <p className="text-center mt-4 text-naaya-dark/50 text-base md:text-lg">
                            En vous inscrivant, vous acceptez nos{" "}
                            <Link
                                href="/conditions-generales-utilisation"
                                className="font-bold text-naaya-terracotta hover:underline"
                            >
                                Conditions d&apos;Utilisation
                            </Link>
                        </p>
                    )}
                </form>

                {/* Lien mot de passe oublié */}
                <div className="text-center">
                    <button
                        type="button"
                        onClick={() => switchMode("forgot")}
                        className="text-naaya-terracotta hover:text-naaya-terracotta/80 font-bold text-sm underline underline-offset-4"
                    >
                        Mot de passe oublié ?
                    </button>
                </div>
            </div>

            {/* Footer aide */}
            <p className="text-center mt-8 text-naaya-dark/50 text-sm">
                Besoin d&apos;aide ?{" "}
                <Link href="/contact" className="font-bold hover:text-naaya-terracotta transition-colors">
                    Contactez le support
                </Link>
            </p>
        </div>
    );
}

// ────────────────────────────────────────────────────────────────────────────
// Wrapper avec Suspense (obligatoire pour useSearchParams dans Next.js App Router)
// ────────────────────────────────────────────────────────────────────────────
// useSearchParams() doit être utilisé dans un composant enfant de <Suspense>.
// Sans ce wrapper, Next.js lèvera une erreur de build : 
// "useSearchParams() should be wrapped in a suspense boundary"

const LoginForm: React.FC = () => {
    return (
        <Suspense
            fallback={
                <div className="w-full max-w-[480px] flex items-center justify-center py-20">
                    <div className="animate-spin h-8 w-8 border-4 border-naaya-terracotta/20 border-t-naaya-terracotta rounded-full" />
                </div>
            }
        >
            <LoginFormContent />
        </Suspense>
    );
};

export default LoginForm;
