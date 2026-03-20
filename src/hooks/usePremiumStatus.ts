"use client";

// =============================================
// Hook — usePremiumStatus
// =============================================
// Lit le statut premium (isPremium) de l'utilisateur
// connecté depuis Firestore, en temps réel (onSnapshot).
//
// Retourne :
//   - isPremium : boolean (true si l'utilisateur a payé)
//   - isLoading : boolean (true pendant le chargement initial)
//   - error     : string | null (message d'erreur si Firestore échoue)
//
// Usage :
//   const { isPremium, isLoading } = usePremiumStatus();
//   if (!isPremium) return <PremiumGate />;
// =============================================

import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

interface UsePremiumStatusReturn {
    /** Vrai si l'utilisateur a un abonnement premium actif */
    isPremium: boolean;
    /** Vrai pendant le chargement initial (auth + Firestore) */
    isLoading: boolean;
    /** Message d'erreur si la lecture Firestore échoue */
    error: string | null;
}

export function usePremiumStatus(): UsePremiumStatusReturn {
    const [isPremium, setIsPremium] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Étape 1 : écoute les changements d'authentification Firebase
        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            if (!user) {
                // Pas d'utilisateur connecté → pas premium
                setIsPremium(false);
                setIsLoading(false);
                return;
            }

            // Étape 2 : écoute le document Firestore de l'utilisateur en temps réel
            // onSnapshot met à jour immédiatement quand Firestore change
            const userDocRef = doc(db, "users", user.uid);
            const unsubscribeFirestore = onSnapshot(
                userDocRef,
                (snapshot) => {
                    if (snapshot.exists()) {
                        // Lit le champ isPremium dans le document Firestore
                        setIsPremium(snapshot.data()?.isPremium === true);
                    } else {
                        // Aucun document Firestore → pas premium
                        setIsPremium(false);
                    }
                    setIsLoading(false);
                },
                (err) => {
                    // Erreur Firestore (règles, réseau...)
                    console.error("Erreur lecture statut premium:", err);
                    setError("Impossible de vérifier le statut premium.");
                    setIsLoading(false);
                }
            );

            // Nettoyage : arrête l'écoute Firestore quand le composant est démonté
            return unsubscribeFirestore;
        });

        // Nettoyage : arrête l'écoute Auth quand le composant est démonté
        return () => unsubscribeAuth();
    }, []);

    return { isPremium, isLoading, error };
}

export default usePremiumStatus;
