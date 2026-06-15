"use client";

import React, { useEffect, useState, createContext, useContext } from 'react';
import { useSearchParams } from 'next/navigation';
import { onAuthStateChanged, signInAnonymously, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { validateInvitationAction, recordInvitationAccessAction } from '@/actions/invitations';

// --- Context ---
interface GuestContextType {
    token: string;
    storyId: string;
    guestName: string;
    currentUser: User | null;
}

const GuestContext = createContext<GuestContextType | null>(null);

export const useGuest = () => {
    const context = useContext(GuestContext);
    if (!context) throw new Error("useGuest doit être utilisé à l'intérieur d'un GuestGuard");
    return context;
};

// --- Guard ---
export default function GuestGuard({ children }: { children: React.ReactNode }) {
    const searchParams = useSearchParams();
    const token = searchParams.get("token") || "";

    const [status, setStatus] = useState<"loading" | "valid" | "error" | "consumed">("loading");
    const [errorMessage, setErrorMessage] = useState("");
    const [storyId, setStoryId] = useState("");
    const [guestName, setGuestName] = useState("");
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    useEffect(() => {
        if (!token) {
            setStatus("error");
            setErrorMessage("Lien d'invitation manquant. Veuillez utiliser le lien fourni dans votre email.");
            return;
        }

        let unsubscribe: (() => void) | null = null;

        const initGuest = async () => {
            try {
                // 1. Valider le token côté serveur (Lecture seule)
                const result = await validateInvitationAction(token);
                
                if (result.status === "invalid") {
                    setStatus("error");
                    setErrorMessage("Ce lien d'invitation n'est pas reconnu.");
                    return;
                }
                if (result.status === "expired") {
                    setStatus("error");
                    setErrorMessage("Votre lien d'invitation a expiré. Demandez un nouveau lien.");
                    return;
                }
                if (result.status === "consumed") {
                    // L'invitation a déjà été complètement finalisée
                    setStatus("consumed");
                    setGuestName(result.guestName || "");
                    return;
                }
                if (result.status === "error") {
                    setStatus("error");
                    setErrorMessage(result.errorMessage || "Erreur lors de la vérification de l'invitation.");
                    return;
                }

                // L'invitation est valide
                setStoryId(result.storyId || "");
                setGuestName(result.guestName || "");

                // 2. Vérifier si on a déjà une session active (anonyme ou non)
                unsubscribe = onAuthStateChanged(auth, async (user) => {
                    let activeUser = user;
                    
                    if (!activeUser) {
                        // Pas de session -> Créer une session anonyme
                        try {
                            const credential = await signInAnonymously(auth);
                            activeUser = credential.user;
                        } catch (err) {
                            console.error("[GuestGuard] Erreur lors de la création de la session anonyme", err);
                            setStatus("error");
                            setErrorMessage("Impossible d'initialiser la session de l'invité.");
                            return;
                        }
                    }

                    setCurrentUser(activeUser);

                    // 3. Enregistrer l'accès (Transaction Atomique)
                    if (activeUser) {
                        const idToken = await activeUser.getIdToken();
                        const accessResult = await recordInvitationAccessAction(token, idToken);
                        
                        if (!accessResult.success) {
                            // Erreur d'accès (ex: consommé juste avant)
                            setStatus("error");
                            setErrorMessage(accessResult.error || "Impossible d'accéder au studio.");
                            return;
                        }

                        // Tout est bon, on affiche le children
                        setStatus("valid");
                    }
                });

            } catch (err) {
                console.error("[GuestGuard] Erreur d'initialisation", err);
                setStatus("error");
                setErrorMessage("Une erreur inattendue s'est produite.");
            }
        };

        initGuest();

        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, [token]);

    // --- Render ---
    if (status === "loading") {
        return (
            <div className="flex flex-col h-screen w-full items-center justify-center bg-[#1a281f] gap-4">
                <span className="relative flex h-8 w-8">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-naaya-terracotta opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-8 w-8 bg-naaya-terracotta"></span>
                </span>
                <p className="text-white/60 font-quicksand font-medium text-lg">Préparation de votre studio...</p>
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="flex flex-col h-screen w-full items-center justify-center bg-[#1a281f] p-6 text-center font-display">
                <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 mb-6 border border-red-500/20">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold text-white mb-4">Accès impossible</h1>
                <p className="text-white/60 text-lg max-w-md">{errorMessage}</p>
            </div>
        );
    }

    if (status === "consumed") {
        return (
            <div className="flex flex-col h-screen w-full items-center justify-center bg-[#1a281f] p-6 text-center font-display">
                <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center text-green-400 mb-6 border border-green-500/20">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold text-white mb-4">Histoire déjà finalisée</h1>
                <p className="text-white/60 text-lg max-w-md mb-8">
                    {guestName ? `Merci ${guestName} ! ` : "Merci ! "}
                    Cet enregistrement a déjà été envoyé avec succès. L'enfant va adorer l'entendre.
                </p>
                <div className="text-white/40 text-sm">Vous pouvez fermer cette page en toute sécurité.</div>
            </div>
        );
    }

    // status === "valid"
    return (
        <GuestContext.Provider value={{ token, storyId, guestName, currentUser }}>
            {children}
        </GuestContext.Provider>
    );
}
