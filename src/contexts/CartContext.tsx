"use client";

// =============================================
// CartContext — Gestion globale du panier naaya
// =============================================
// Ce contexte fournit l'état du panier à toute l'app.
// Les données sont persistées dans le Local Storage
// du navigateur pour survivre aux rechargements.
// =============================================

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { CartItem, CartAction, CartContextType } from '@/types/cart';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from '@/types/cart';

// ── Clé unique pour le Local Storage ──
const STORAGE_KEY = 'naaya-cart';

// ── Reducer : gère toutes les actions sur le panier ──
function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
    switch (action.type) {
        // Ajouter un article (ou augmenter la quantité s'il existe déjà)
        case 'ADD_ITEM': {
            // Helper pour vérifier si deux personnalisations sont identiques
            const isSameCustomization = (a?: CartItem['customization'], b?: CartItem['customization']) => {
                if (!a && !b) return true;
                if (!a || !b) return false;
                return (
                    a.childName === b.childName &&
                    a.storyTitle === b.storyTitle &&
                    a.culture === b.culture &&
                    a.theme === b.theme &&
                    a.ageGroup === b.ageGroup
                );
            };

            const existingIndex = state.findIndex(item =>
                item.id === action.payload.id &&
                isSameCustomization(item.customization, action.payload.customization)
            );

            if (existingIndex >= 0) {
                // L'article identique avec la même personnalisation est déjà dans le panier → on augmente la quantité
                const updated = [...state];
                updated[existingIndex] = {
                    ...updated[existingIndex],
                    quantity: updated[existingIndex].quantity + action.payload.quantity,
                };
                return updated;
            }

            // Nouvel article ou personnalisation distincte
            const newPayload = { ...action.payload };
            if (newPayload.customization && state.some(item => item.id === newPayload.id)) {
                // Si le même produit de base existe déjà avec une personnalisation différente, lui attribuer un id unique
                newPayload.id = `${newPayload.id}-${Date.now()}`;
            }

            return [...state, newPayload];
        }

        // Supprimer un article par son id
        case 'REMOVE_ITEM':
            return state.filter(item => item.id !== action.payload);

        // Modifier la quantité (minimum 1)
        case 'UPDATE_QUANTITY': {
            if (action.payload.quantity < 1) return state;
            return state.map(item =>
                item.id === action.payload.id
                    ? { ...item, quantity: action.payload.quantity }
                    : item
            );
        }

        // Vider tout le panier
        case 'CLEAR_CART':
            return [];

        // Charger le panier depuis le Local Storage
        case 'LOAD_CART':
            return action.payload;

        default:
            return state;
    }
}

// ── Création du Context (valeur par défaut vide) ──
const CartContext = createContext<CartContextType | undefined>(undefined);

// ── Provider : enveloppe l'app pour fournir le panier ──
export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, dispatch] = useReducer(cartReducer, []);

    // Au montage : charger le panier depuis le Local Storage
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved) as CartItem[];
                if (Array.isArray(parsed) && parsed.length > 0) {
                    dispatch({ type: 'LOAD_CART', payload: parsed });
                }
            }
        } catch {
            // Si les données sont corrompues, on les ignore
        }
    }, []);

    // À chaque changement : sauvegarder dans le Local Storage
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch {
            // Si le Local Storage est plein, on ignore silencieusement
        }
    }, [items]);

    // ── Actions exposées aux composants ──
    const addItem = useCallback((item: CartItem) => {
        dispatch({ type: 'ADD_ITEM', payload: item });
    }, []);

    const removeItem = useCallback((id: string) => {
        dispatch({ type: 'REMOVE_ITEM', payload: id });
    }, []);

    const updateQuantity = useCallback((id: string, quantity: number) => {
        dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
    }, []);

    const clearCart = useCallback(() => {
        dispatch({ type: 'CLEAR_CART' });
    }, []);

    // ── Valeurs calculées ──
    // Nombre total d'articles (somme des quantités)
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    // Montant total en euros
    const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const value: CartContextType = {
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

// ── Hook personnalisé pour accéder au panier ──
// Utilise : const { items, addItem, totalPrice } = useCart();
export function useCart(): CartContextType {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart doit être utilisé à l\'intérieur de <CartProvider>');
    }
    return context;
}

// Exporter aussi les constantes pour les composants qui en ont besoin
export { FREE_SHIPPING_THRESHOLD, SHIPPING_COST };
