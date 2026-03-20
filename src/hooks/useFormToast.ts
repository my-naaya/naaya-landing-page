"use client";

// =============================================
// Hook — useFormToast
// =============================================
// Hook générique pour gérer l'état d'un formulaire asynchrone.
// Encapsule : isLoading, error, success + gestion automatique des toasts.
//
// Usage :
//   const { isLoading, handleSubmit } = useFormToast();
//   <button onClick={() => handleSubmit(async () => { await maFonction() })}>
//
// Avantage : on ne duplique plus la logique try/catch dans chaque composant.
// =============================================

import { useState, useCallback } from "react";
import { toast } from "sonner";

interface UseFormToastOptions {
    /** Message de succès affiché dans le toast (optionnel) */
    successMessage?: string;
    /** Message d'erreur par défaut si l'exception n'a pas de message */
    defaultErrorMessage?: string;
    /** Callback exécuté après le succès (ex: reset du formulaire) */
    onSuccess?: () => void;
}

interface UseFormToastReturn {
    /** Vrai pendant l'exécution de la fonction asynchrone */
    isLoading: boolean;
    /** Message d'erreur si l'opération a échoué, null si succès */
    error: string | null;
    /** Vrai si l'opération s'est terminée avec succès */
    isSuccess: boolean;
    /**
     * Exécute une fonction asynchrone en gérant automatiquement :
     * - L'état de chargement (isLoading)
     * - Les erreurs (toast.error + state error)
     * - Le succès (toast.success + state isSuccess)
     *
     * @param asyncFn - La fonction asynchrone à exécuter
     */
    handleSubmit: (asyncFn: () => Promise<void>) => Promise<void>;
    /** Réinitialise les états error et isSuccess */
    reset: () => void;
}

export function useFormToast({
    successMessage = "Opération réussie.",
    defaultErrorMessage = "Une erreur est survenue. Veuillez réessayer.",
    onSuccess,
}: UseFormToastOptions = {}): UseFormToastReturn {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);

    // useCallback évite de recréer la fonction à chaque rendu
    const handleSubmit = useCallback(
        async (asyncFn: () => Promise<void>) => {
            setIsLoading(true);
            setError(null);
            setIsSuccess(false);

            try {
                await asyncFn();
                // Succès : affiche le toast et met à jour l'état
                setIsSuccess(true);
                toast.success(successMessage);
                onSuccess?.();
            } catch (err) {
                // Erreur : extrait le message lisible ou utilise le message par défaut
                const message =
                    err instanceof Error ? err.message : defaultErrorMessage;
                setError(message);
                toast.error(message);
            } finally {
                setIsLoading(false);
            }
        },
        [successMessage, defaultErrorMessage, onSuccess]
    );

    const reset = useCallback(() => {
        setError(null);
        setIsSuccess(false);
    }, []);

    return { isLoading, error, isSuccess, handleSubmit, reset };
}

export default useFormToast;
