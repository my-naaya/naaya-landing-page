import { Story } from '../data/stories';
import { Product } from '../data/products';

// Types d'utilisateur
export interface UserProfile {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    avatarUrl?: string;
    createdAt: string; // ISO Date
    addresses: UserAddress[];

    // --- E-commerce & Stripe ---
    stripeCustomerId?: string | null;  // ID du client chez Stripe (ex: "cus_12345")
    shippingAddress?: {
        line1: string;
        line2?: string;
        city: string;
        postalCode: string;
        country: string;
    } | null;
    billingAddress?: {                 // Peut être différent si cadeau
        line1: string;
        line2?: string;
        city: string;
        postalCode: string;
        country: string;
    } | null;
    phoneNumber?: string | null;       // Utile pour la livraison et SMS Brevo

    // --- Accès & Abonnements (Spécifique Naaya) ---
    activeSubscriptions?: string[];    // IDs des abonnements Stripe actifs (ex: ['sub_123'])
    ownedAudioStories?: string[];      // IDs des histoires audio débloquées ou achetées à l'unité

    // --- Profil EdTech / Usage (Spécifique Naaya) ---
    educationalProfile?: {
        childAge?: number;
        interests?: string[];           // thèmes préférés (ex: ["espace", "animaux"])
        languageLevel?: "beginner" | "intermediate" | "advanced";
        lastActivityAt: string | null;  // Dernière histoire écoutée (ISO Date)
    } | null;

    // --- Abonnement (Source de vérité Stripe) ---
    subscription?: {
        isActive: boolean;
        planName: string | null;
        planKey: string | null;
        stripeSubscriptionId: string | null;
        stripeCustomerId: string | null;
        stripePriceId: string | null;
        stripeProductId: string | null;
        status: string | null;
        amount: number | null;
        currency: string | null;
        interval: 'month' | 'year' | null;
        cancelAtPeriodEnd: boolean;
        currentPeriodStart: any | null; // Firestore Timestamp
        currentPeriodEnd: any | null;   // Firestore Timestamp
        trialEnd: any | null;           // Firestore Timestamp
        canceledAt: any | null;         // Firestore Timestamp
        updatedAt: any | null;          // Firestore Timestamp
    };
}

export interface UserAddress {
    id: string;
    type: 'billing' | 'shipping';
    name: string;
    street: string;
    city: string;
    postalCode: string;
    country: string;
    isDefault: boolean;
}

// Types de commandes (E-commerce)
export interface Order {
    id: string;
    date: string; // ISO Date
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    total: number;
    currency: string;
    items: OrderItem[];
    invoiceUrl?: string; // Lien vers PDF
}

export interface OrderItem {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    image: string;
}

// Types pour la bibliothèque / éléments enregistrés
export interface SavedItem {
    id: string;
    type: 'story' | 'product' | 'bundle';
    dateAdded: string; // ISO Date
    // On stocke soit la référence complète (pour le mock), soit l'ID
    referenceId: string;
    data?: Story | Product; // Optionnel, pour le mock surtout
}

// Types pour l'historique d'activité
export interface HistoryEvent {
    id: string;
    type: 'purchase' | 'listen' | 'account_update' | 'login' | 'download';
    date: string; // ISO Date
    description: string;
    details?: string; // Métadonnées sup
    icon?: string; // Emoji ou nom d'icône pour l'UI
}

// État global de l'utilisateur (pour le context/mock)
export interface UserAccount {
    profile: UserProfile;
    orders: Order[];
    savedItems: SavedItem[];
    history: HistoryEvent[];
}
