// =============================================
// Types Firestore — Architecture E-Commerce naaya
// =============================================
// Ces interfaces décrivent la structure des documents
// stockés dans Firestore. Elles sont utilisées côté
// client (Next.js) pour typer les requêtes et les réponses.
// =============================================

import { Timestamp } from 'firebase/firestore';

// ── Collection: products ──────────────────────

/**
 * Caractéristiques pédagogiques du produit.
 * Stockées comme un "map" (objet) dans Firestore.
 */
export interface PedagogicalFeatures {
    /** Développe l'imagination via des histoires audio sans images */
    mental_imagery: boolean;
    /** Favorise la concentration et l'écoute active */
    cognitive_focus: boolean;
    /** Développe le vocabulaire et la compréhension orale */
    language_acquisition: boolean;
    /** Aide à gérer les émotions à travers les contes */
    emotional_intelligence: boolean;
    /** Alternative sans écran pour les enfants */
    digital_detox: boolean;
}

// ── Sous-interfaces pour les nouveaux champs ────

/**
 * Dimensions du colis en centimètres.
 */
export interface ProductDimensions {
    length: number;
    width: number;
    height: number;
    /** Unité toujours en centimètres */
    unit: 'cm';
}

/**
 * Résumé dénormalisé des avis clients.
 * Dénormalisé dans le document produit pour éviter
 * des lectures coûteuses à chaque affichage.
 */
export interface ReviewsSummary {
    /** Moyenne des notes (ex: 4.8) */
    average_rating: number;
    /** Nombre total d'avis */
    total_count: number;
}

/**
 * Une variante de produit (ex: couleur, tranche d'âge).
 */
export interface ProductVariant {
    /** Identifiant unique de la variante */
    id: string;
    /** Libellé affiché (ex: "Tranche d'âge 3-5 ans") */
    name: string;
    /**
     * SKU (Stock Keeping Unit) de la variante.
     * Référence interne unique pour la gestion des stocks.
     */
    sku: string;
    /** Prix de la variante en euros */
    price: number;
    /**
     * Prix barré pour la promo — null si aucune promotion active.
     * Ne pas utiliser 0 : utiliser null.
     */
    compare_at_price: number | null;
    /** Quantité en stock pour cette variante */
    stock_quantity: number;
    /** URL de l'image spécifique à cette variante (optionnel) */
    image?: string;
}

/**
 * Un produit du catalogue naaya.
 * Collection Firestore : `products`
 * ID du document : auto-généré ou basé sur le slug
 */
export interface Product {
    /** Identifiant URL-friendly (ex: "boite-naaya") */
    slug: string;
    /** Nom complet du produit */
    name: string;
    /** Prix en euros (ex: 69.99) */
    price: number;
    /** Quantité en stock */
    stock_quantity: number;
    /** Description longue du produit */
    description: string;
    /** URL de l'image principale */
    main_image: string;
    /** URLs des images supplémentaires */
    gallery: string[];
    /** Caractéristiques pédagogiques */
    pedagogical_features: PedagogicalFeatures;
    /** Date de création du document — doit être un Timestamp Firestore natif, pas une string ISO */
    created_at: Timestamp;
    /** Date de dernière mise à jour — doit être un Timestamp Firestore natif, pas une string ISO */
    updated_at: Timestamp;

    // ── Gestion du catalogue ─────────────────────

    /**
     * Statut de publication du produit.
     * - 'draft' : brouillon, non visible dans le catalogue.
     * - 'published' : visible et achetable.
     * - 'archived' : retiré du catalogue mais conservé en historique.
     */
    status: 'draft' | 'published' | 'archived';

    /** Si true, le produit est mis en avant (homepage, recommandations) */
    is_featured: boolean;

    // ── Tarification ─────────────────────────────

    /**
     * Prix barré utilisé pour afficher les promotions.
     * Exemple : compare_at_price: 59.99 + price: 49.99 → affiché "~~59,99€~~ 49,99€".
     * Utiliser null (et NON 0) quand aucune promotion n'est active.
     */
    compare_at_price: number | null;

    /**
     * Devise ISO 4217 (ex: "EUR", "USD").
     * Permet le support multi-devises futur.
     */
    currency: string;

    // ── Logistique & expédition ──────────────────

    /**
     * SKU (Stock Keeping Unit) — référence interne unique du produit.
     * Utilisé pour la gestion des stocks et les intégrations ERP.
     */
    sku: string;

    /**
     * GTIN / EAN-13 — code barre à 13 chiffres.
     * Obligatoire pour les flux Google Shopping et Amazon.
     * IMPORTANT : doit être une string de EXACTEMENT 13 chiffres (ex: "3760123456789").
     */
    gtin: string;

    /** Poids du colis en grammes (utilisé pour le calcul des frais de port) */
    weight: number;

    /** Dimensions du colis en centimètres */
    dimensions: ProductDimensions;

    // ── Avis clients ─────────────────────────────

    /**
     * Résumé dénormalisé des avis clients.
     * Mis à jour via Cloud Function à chaque nouvel avis.
     */
    reviews_summary: ReviewsSummary;

    // ── Variantes produit ────────────────────────

    /**
     * Liste des variantes du produit.
     * Tableau vide [] si le produit n'a pas de variantes.
     */
    variants: ProductVariant[];
}

// ── Collection: orders ────────────────────────

/**
 * Un article dénormalisé dans une commande.
 * Le nom et le prix sont figés au moment de l'achat
 * pour que l'historique ne change pas si le catalogue évolue.
 */
export interface OrderItem {
    /** ID du document produit dans la collection `products` */
    product_id: string;
    /** Nom du produit au moment de l'achat (dénormalisé) */
    product_name: string;
    /** Prix unitaire au moment de l'achat (dénormalisé) */
    unit_price: number;
    /** Quantité commandée */
    quantity: number;
}

/** Statuts possibles d'une commande */
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

/**
 * Une commande client.
 * Collection Firestore : `orders`
 */
export interface Order {
    /** UID Firebase du client (= clé de users/{userId}) */
    customer_id: string;
    /** Articles commandés (prix figés à l'achat) */
    items: OrderItem[];
    /** Montant total en euros */
    total_amount: number;
    /** Statut actuel de la commande */
    status: OrderStatus;
    /** ID du PaymentIntent Stripe (renseigné par le backend) */
    stripe_payment_intent_id?: string;
    /** Date de création de la commande */
    created_at: Timestamp;
}

// ── Collection: users ─────────────────────────

/**
 * Une adresse de livraison.
 * Sous-collection Firestore : `users/{userId}/shipping_addresses`
 */
export interface ShippingAddress {
    /** Libellé de l'adresse (ex: "Maison", "Bureau") */
    label: string;
    /** Nom complet du destinataire */
    full_name: string;
    /** Numéro et nom de rue */
    street: string;
    /** Ville */
    city: string;
    /** Code postal */
    postal_code: string;
    /** Pays (ex: "FR") */
    country: string;
}

/**
 * Un profil utilisateur.
 * Collection Firestore : `users`
 * ID du document : UID Firebase Auth
 */
export interface User {
    /** Adresse email */
    email: string;
    /** Nom affiché */
    display_name: string;
    /** Date de création du compte */
    created_at: Timestamp;
}
