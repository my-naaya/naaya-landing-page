// =============================================
// Service Stripe — Centralisation des appels API
// =============================================
// Ce fichier est le seul endroit où l'on appelle
// la Cloud Function Firebase "createCheckoutSession".
// Aucun composant React ne doit faire de fetch() direct.
// =============================================

import type { StoryCustomization } from '@/types/cart';

/** Structure d'un article envoyé à Stripe */
export interface StripeCheckoutItem {
    id: string;          // Identifiant ou slug produit (requis par le backend pour vérification du prix en base)
    name: string;
    price: number;       // En euros (ex: 69.99)
    quantity: number;
    image: string;
    customization?: StoryCustomization;
}

/** Paramètres de la fonction */
interface CreateCheckoutParams {
    items: StripeCheckoutItem[];
    newsletter: boolean;
    firebaseUID?: string;
    email?: string;
}

/** Résultat retourné par la Cloud Function */
interface CreateCheckoutResult {
    url: string;
}

/**
 * Crée une session Stripe Checkout via la Cloud Function Firebase.
 * En cas de succès, retourne l'URL de la page de paiement Stripe.
 * En cas d'erreur, lève une exception avec un message lisible.
 */
export async function createCheckoutSession(
    params: CreateCheckoutParams
): Promise<CreateCheckoutResult> {
    // L'URL de base est définie dans .env.local :
    // NEXT_PUBLIC_FUNCTIONS_BASE_URL=https://europe-west1-naaya-landing-page-v37b8.cloudfunctions.net
    const baseUrl = process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL;

    if (!baseUrl) {
        throw new Error(
            "Variable d'environnement NEXT_PUBLIC_FUNCTIONS_BASE_URL manquante."
        );
    }

    const response = await fetch(`${baseUrl}/createCheckoutSession`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(
            data.error || "Une erreur est survenue lors de la création du paiement."
        );
    }

    return { url: data.url };
}
