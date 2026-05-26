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
import { doc, onSnapshot, collection, query, where } from "firebase/firestore";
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

            // Étape 2 : écoute les abonnements de l'utilisateur connecté en temps réel
            // Filtré obligatoirement par parentId == user.uid et status actif (active / trialing)
            const subscriptionsRef = collection(db, "subscriptions");
            const q = query(
                subscriptionsRef,
                where("parentId", "==", user.uid),
                where("status", "in", ["active", "trialing"])
            );

            const unsubscribeFirestore = onSnapshot(
                q,
                (snapshot) => {
                    // Si on trouve au moins une souscription active, l'utilisateur est Premium
                    setIsPremium(!snapshot.empty);
                    setIsLoading(false);
                },
                (err) => {
                    // Erreur Firestore (règles de sécurité, problème réseau...)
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
