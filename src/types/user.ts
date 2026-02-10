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
