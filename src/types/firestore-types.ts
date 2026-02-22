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
    /** Date de création du document */
    created_at: Timestamp;
    /** Date de dernière mise à jour */
    updated_at: Timestamp;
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
