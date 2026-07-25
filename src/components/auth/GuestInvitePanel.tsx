"use client";

// =============================================
// GuestInvitePanel — Panneau "Lien d'invitation"
// =============================================
// Composant autonome qui gère les 6 états visuels du parcours invité :
//   loading  → Vérification en cours
//   valid    → Invitation valide, accueil chaleureux
//   consumed → Déjà finalisé, message bienveillant
//   expired  → Lien expiré, message informatif
//   invalid  → Lien inconnu, message rassurant
//   error    → Erreur serveur, bouton réessayer
//
// Ce composant :
//   1. Appelle validateInvitationAction au montage
//   2. Si valide, propose le bouton d'accès
//   3. Sur clic : signInAnonymously() → recordInvitationAccessAction() → redirection
// =============================================

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { signInAnonymously } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { toast } from "sonner";
import { validateInvitationAction } from "@/actions/invitations";
import { recordInvitationAccessAction } from "@/actions/invitations";
import { Button } from "@/components/ui/Button";
import type { InvitationStatus } from "@/types/invitation";

// ────────────────────────────────────────────────────────────────────────────
// Types internes
// ────────────────────────────────────────────────────────────────────────────

interface GuestInvitePanelProps {
    /** Token extrait de l'URL (?token=...) */
    token: string;
}

interface PanelState {
    status: InvitationStatus | "loading";
    guestName?: string;
    storyId?: string;
}

// ────────────────────────────────────────────────────────────────────────────
// Icônes SVG inline (pas de dépendance externe)
// ────────────────────────────────────────────────────────────────────────────

function IconMicrophone() {
    return (
        <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
            />
        </svg>
    );
}

function IconCheck() {
    return (
        <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
        </svg>
    );
}

function IconClock() {
    return (
        <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
        </svg>
    );
}

function IconXCircle() {
    return (
        <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
            aria-hidden="true"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
        </svg>
    );
}

// ────────────────────────────────────────────────────────────────────────────
// Sous-composants d'état (UI déclarative)
// ────────────────────────────────────────────────────────────────────────────

/** État "Chargement" */
function StateLoading() {
    return (
        <div className="text-center py-6">
            <div className="flex justify-center mb-5">
                <div className="animate-spin h-10 w-10 border-4 border-naaya-terracotta/20 border-t-naaya-terracotta rounded-full" />
            </div>
            <p className="font-quicksand font-semibold text-naaya-dark text-lg">
                Vérification de votre invitation…
            </p>
            <p className="text-naaya-dark/60 text-sm mt-1">
                Un petit instant, on prépare tout pour vous ✨
            </p>
        </div>
    );
}

/** État "Valide" — accueil chaleureux */
function StateValid({
    guestName,
    onAccess,
    isLoading,
}: {
    guestName: string;
    onAccess: () => void;
    isLoading: boolean;
}) {
    return (
        <div className="text-center">
            {/* Icône festive */}
            <div className="flex justify-center mb-5">
                <div className="w-16 h-16 rounded-full bg-naaya-terracotta/10 flex items-center justify-center text-naaya-terracotta animate-soft-pulse">
                    <IconMicrophone />
                </div>
            </div>

            {/* Titre de bienvenue */}
            <h1 className="font-quicksand text-2xl font-bold text-naaya-dark mb-2">
                Bonjour{guestName ? `, ${guestName}` : ""} ! 👋
            </h1>
            <p className="text-naaya-dark/70 leading-relaxed mb-2 text-sm md:text-base">
                Vous avez reçu une invitation pour enregistrer une histoire naaya.
            </p>
            <p className="text-naaya-dark/60 text-sm mb-8 leading-relaxed">
                Aucun compte requis — cliquez simplement sur le bouton pour commencer
                votre enregistrement dans le studio.
            </p>

            {/* Bouton principal */}
            <Button
                variant="default"
                size="lg"
                onClick={onAccess}
                disabled={isLoading}
                className="w-full font-quicksand whitespace-nowrap"
                id="btn-enregistrer-histoire"
            >
                {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin h-4 w-4 border-2 border-white/20 border-t-white rounded-full" />
                        Ouverture du studio…
                    </span>
                ) : (
                    <span className="flex items-center justify-center gap-2">
                        <IconMicrophone />
                        Enregistrer mon histoire
                    </span>
                )}
            </Button>

            {/* Réassurance */}
            <p className="text-naaya-dark/40 text-xs mt-4 leading-relaxed">
                Votre session est sécurisée. Vous pourrez revenir plus tard si besoin.
            </p>
        </div>
    );
}

/** État "Consommé" — enregistrement déjà finalisé */
function StateConsumed({ guestName }: { guestName?: string }) {
    return (
        <div className="text-center">
            <div className="flex justify-center mb-5">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <IconCheck />
                </div>
            </div>
            <h1 className="font-quicksand text-2xl font-bold text-naaya-dark mb-2">
                Histoire enregistrée 🎉
            </h1>
            <p className="text-naaya-dark/70 leading-relaxed text-sm md:text-base mb-6">
                {guestName ? `Merci ${guestName} ! Votre` : "Votre"} histoire a bien été
                enregistrée et transmise. L&apos;enregistrement est maintenant finalisé.
            </p>
            <div className="bg-green-50 rounded-xl p-4 text-left border border-green-100">
                <p className="text-green-800 text-sm leading-relaxed">
                    ✅ Cet lien a déjà été utilisé pour finaliser un enregistrement.
                    Si vous pensez qu&apos;il y a une erreur,{" "}
                    <a
                        href="/contact"
                        className="font-bold underline underline-offset-2 hover:text-green-900"
                    >
                        contactez le support naaya
                    </a>
                    .
                </p>
            </div>
        </div>
    );
}

/** État "Expiré" — lien périmé */
function StateExpired({ guestName }: { guestName?: string }) {
    return (
        <div className="text-center">
            <div className="flex justify-center mb-5">
                <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-500">
                    <IconClock />
                </div>
            </div>
            <h1 className="font-quicksand text-2xl font-bold text-naaya-dark mb-2">
                Ce lien a expiré
            </h1>
            <p className="text-naaya-dark/70 leading-relaxed text-sm md:text-base mb-6">
                {guestName ? `Bonjour ${guestName}. Votre` : "Votre"} invitation
                n&apos;est plus valide — sa durée de validité est dépassée.
            </p>
            <div className="bg-amber-50 rounded-xl p-4 text-left border border-amber-100">
                <p className="text-amber-800 text-sm leading-relaxed">
                    🕐 Demandez à la personne qui vous a envoyé ce lien de vous en envoyer
                    un nouveau, ou{" "}
                    <a
                        href="/contact"
                        className="font-bold underline underline-offset-2 hover:text-amber-900"
                    >
                        contactez notre équipe
                    </a>{" "}
                    pour de l&apos;aide.
                </p>
            </div>
        </div>
    );
}

/** État "Invalide" — token inconnu */
function StateInvalid() {
    return (
        <div className="text-center">
            <div className="flex justify-center mb-5">
                <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-400">
                    <IconXCircle />
                </div>
            </div>
            <h1 className="font-quicksand text-2xl font-bold text-naaya-dark mb-2">
                Lien non reconnu
            </h1>
            <p className="text-naaya-dark/70 leading-relaxed text-sm md:text-base mb-6">
                Ce lien d&apos;invitation ne correspond à aucune invitation active. Il
                est peut-être incomplet ou a été mal copié.
            </p>
            <div className="bg-red-50 rounded-xl p-4 text-left border border-red-100">
                <p className="text-red-800 text-sm leading-relaxed">
                    💡 Vérifiez que vous avez bien copié le lien en entier depuis votre
                    email ou SMS. Si le problème persiste,{" "}
                    <a
                        href="/contact"
                        className="font-bold underline underline-offset-2 hover:text-red-900"
                    >
                        contactez le support naaya
                    </a>
                    .
                </p>
            </div>
        </div>
    );
}

/** État "Erreur" — problème serveur ou réseau */
function StateError({ onRetry }: { onRetry: () => void }) {
    return (
        <div className="text-center">
            <div className="flex justify-center mb-5">
                <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400">
                    <IconXCircle />
                </div>
            </div>
            <h1 className="font-quicksand text-2xl font-bold text-naaya-dark mb-2">
                Oups, une erreur s&apos;est produite
            </h1>
            <p className="text-naaya-dark/70 leading-relaxed text-sm md:text-base mb-6">
                Nous n&apos;avons pas pu vérifier votre invitation. Cela peut arriver en
                cas de problème de connexion passager.
            </p>
            <Button
                variant="secondary"
                size="default"
                onClick={onRetry}
                className="w-full font-quicksand"
                id="btn-retry-invitation"
            >
                Réessayer
            </Button>
            <p className="text-naaya-dark/40 text-xs mt-4">
                Si le problème persiste, contactez{" "}
                <a href="/contact" className="underline">
                    le support naaya
                </a>
                .
            </p>
        </div>
    );
}

// ────────────────────────────────────────────────────────────────────────────
// Composant principal
// ────────────────────────────────────────────────────────────────────────────

export function GuestInvitePanel({ token }: GuestInvitePanelProps) {
    const router = useRouter();

    // ── States
    const [panelState, setPanelState] = useState<PanelState>({ status: "loading" });
    const [isAccessLoading, setIsAccessLoading] = useState(false);

    // ── Validation de l'invitation au montage et lors d'un retry
    const validateToken = useCallback(async () => {
        setPanelState({ status: "loading" });

        if (!token) {
            setPanelState({ status: "invalid" });
            return;
        }

        const result = await validateInvitationAction(token);
        setPanelState({
            status: result.status,
            guestName: result.guestName,
            storyId: result.storyId,
        });
    }, [token]);

    useEffect(() => {
        validateToken();
    }, [validateToken]);

    // ── Handler : Accès au studio (bouton "Enregistrer mon histoire")
    const handleAccess = async () => {
        if (!panelState.storyId) {
            toast.error("Impossible d'ouvrir le studio : identifiant d'histoire manquant.");
            return;
        }

        setIsAccessLoading(true);

        try {
            // 1. Connexion anonyme Firebase Auth (sans compte)
            const credential = await signInAnonymously(auth);
            const idToken = await credential.user.getIdToken();

            // 2. Enregistrement de l'accès (transaction atomique côté serveur)
            const accessResult = await recordInvitationAccessAction(token, idToken);

            if (!accessResult.success) {
                // L'invitation a peut-être expiré ou été consommée entre la validation et le clic
                toast.error(accessResult.error || "Impossible d'accéder à l'invitation.");
                // Revalider pour afficher l'état à jour
                await validateToken();
                return;
            }

            // 3. Redirection vers le studio d'enregistrement
            const studioUrl = `/enregistrer/${panelState.storyId}?token=${encodeURIComponent(token)}`;
            toast.success(accessResult.isFirstAccess ? "Bienvenue dans le studio ! 🎙️" : "Content de vous revoir ! 🎙️");
            router.push(studioUrl);
        } catch (err: any) {
            console.error("[GuestInvitePanel] Erreur lors de l'accès :", err);
            toast.error("Une erreur est survenue. Veuillez réessayer.");
            setIsAccessLoading(false);
        }
        // Note : on ne reset pas isAccessLoading en cas de succès car on est en cours de redirection
    };

    // ────────────────────────────────────────────────────────────────────────
    // Rendu conditionnel selon l'état
    // ────────────────────────────────────────────────────────────────────────
    return (
        <div className="py-2" role="region" aria-label="Accès par lien d'invitation">
            {panelState.status === "loading" && <StateLoading />}

            {panelState.status === "valid" && (
                <StateValid
                    guestName={panelState.guestName || ""}
                    onAccess={handleAccess}
                    isLoading={isAccessLoading}
                />
            )}

            {panelState.status === "consumed" && (
                <StateConsumed guestName={panelState.guestName} />
            )}

            {panelState.status === "expired" && (
                <StateExpired guestName={panelState.guestName} />
            )}

            {panelState.status === "invalid" && <StateInvalid />}

            {panelState.status === "error" && (
                <StateError onRetry={validateToken} />
            )}
        </div>
    );
}

export default GuestInvitePanel;
