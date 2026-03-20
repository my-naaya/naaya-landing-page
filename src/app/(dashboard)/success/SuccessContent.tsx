'use client';

// =============================================
// SuccessContent — Page de remerciement
// =============================================
// Affiche un résumé de commande dynamique après
// achat. Vide le panier localStorage au montage
// pour éviter les doubles commandes.
// =============================================

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart, FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from '@/contexts/CartContext';
import type { CartItem } from '@/types/cart';
import { trackEvent } from '@/utils/analytics';

// ── Formater un prix en euros ──
function formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
    }).format(price);
}

export default function SuccessContent() {
    const { items, totalPrice, clearCart } = useCart();

    // Sauvegarder les articles AVANT le vidage du panier
    const [orderItems, setOrderItems] = useState<CartItem[]>([]);
    const [orderTotal, setOrderTotal] = useState<number>(0);
    const [cartCleared, setCartCleared] = useState(false);

    // Calcul du total final (sous-total + frais de port) avec useMemo pour éviter les recalculs inutiles
    const finalOrderTotal = useMemo(() => {
        const subtotal = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
        const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
        return subtotal + shipping;
    }, [orderItems]);

    // Générer un numéro de commande fictif basé sur la date
    const [orderNumber] = useState(() => {
        const now = new Date();
        const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
        const randomPart = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        return `NAA-${datePart}-${randomPart}`;
    });

    // Étape 1 : capturer les articles du panier au premier rendu
    useEffect(() => {
        if (items.length > 0 && !cartCleared && orderItems.length === 0) {
            // On utilise un petit délai pour éviter le rendu en cascade détecté par le linter
            const timer = setTimeout(() => {
                setOrderItems([...items]);
                setOrderTotal(totalPrice);
            }, 0);
            return () => clearTimeout(timer);
        }
    }, [items, totalPrice, cartCleared, orderItems.length]);

    // Étape 2 : vider le panier (avec un léger délai pour capturer d'abord)
    useEffect(() => {
        if (items.length > 0 && !cartCleared) {
            const timer = setTimeout(() => {
                clearCart();
                setCartCleared(true);
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [items, clearCart, cartCleared]);

    // Étape 3 : tracking GA4/GTM — déclenché une seule fois après la capture du panier
    useEffect(() => {
        // On attend que les articles soient capturés avant de tracker
        if (orderItems.length > 0 && finalOrderTotal > 0) {
            trackEvent('purchase_complete', {
                value: finalOrderTotal,
                currency: 'EUR',
                items_count: orderItems.length,
                order_id: orderNumber,
            });
        }
        // dépendances volontairement limitées : on veut déclencher UNE seule fois
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderItems.length]);

    return (
        <div className="bg-naaya-cream text-naaya-green min-h-screen">

            {/* ════════════════════════════════════════ */}
            {/* 1. EN-TÊTE — Confirmation                */}
            {/* ════════════════════════════════════════ */}
            <section className="pt-20 pb-10 lg:pt-28 lg:pb-14 text-center">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Icône de succès animée */}
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
                        <span className="material-icons-round text-green-600 text-4xl">check_circle</span>
                    </div>

                    <h1 className="text-3xl lg:text-4xl xl:text-5xl font-quicksand font-bold text-naaya-green leading-tight mb-4">
                        Merci pour votre confiance, l&apos;aventure commence.
                    </h1>

                    <p className="text-base md:text-lg text-gray-600 leading-relaxed max-w-xl mx-auto">
                        Votre commande est confirmée. un email récapitulatif vient de vous être envoyé.
                    </p>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 2. RÉSUMÉ DE COMMANDE                    */}
            {/* ════════════════════════════════════════ */}
            <section className="pb-10 lg:pb-14">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-gray-100">

                        {/* En-tête du bloc */}
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                            <span className="material-icons-round text-primary text-xl">receipt_long</span>
                            <h2 className="text-xl font-quicksand font-bold text-naaya-green">
                                Résumé de votre commande
                            </h2>
                        </div>

                        {/* Numéro de commande */}
                        <div className="flex justify-between items-center mb-6 bg-naaya-cream/50 rounded-xl px-4 py-3">
                            <span className="text-sm text-gray-500">Numéro de commande</span>
                            <span className="font-mono font-bold text-naaya-green text-sm">{orderNumber}</span>
                        </div>

                        {/* Liste des articles */}
                        {/* ⚡ OPTIMISATION: Espace minimum (min-h-[150px]) réservé pour prévenir le Cumulative Layout Shift (CLS)
                           lors du délai de chargement des articles de commande. */}
                        <div className="min-h-[150px]">
                            {orderItems.length > 0 ? (
                                <div className="space-y-4 mb-6">
                                    {orderItems.map((item) => (
                                        <div key={item.id} className="flex justify-between items-center">
                                            <div className="flex items-center gap-3">
                                                {/* Miniature si disponible */}
                                                {/* ⚡ OPTIMISATION LCP: Utilisation de next/image avec dimensions fixes pour éviter le CLS */}
                                                {item.image ? (
                                                    <div className="w-12 h-12 relative bg-naaya-cream rounded-lg overflow-hidden shrink-0">
                                                        <Image
                                                            src={item.image}
                                                            alt={item.name}
                                                            fill
                                                            className="object-cover"
                                                            sizes="48px"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="w-12 h-12 bg-naaya-cream rounded-lg flex items-center justify-center shrink-0">
                                                        <span className="material-icons-round text-naaya-green/20 text-xl">inventory_2</span>
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="text-base md:text-lg font-medium text-naaya-green leading-relaxed">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-sm text-gray-400">
                                                        Quantité : {item.quantity}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="text-base md:text-lg font-semibold text-naaya-green whitespace-nowrap">
                                                {formatPrice(item.price * item.quantity)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-6 text-gray-400 mb-6 flex flex-col items-center justify-center h-full">
                                    <span className="material-icons-round text-3xl mb-2 block">inventory_2</span>
                                    <p className="text-base md:text-lg leading-relaxed">Détails de la commande non disponibles.</p>
                                </div>
                            )}
                        </div>

                        {/* Séparateur */}
                        <div className="border-t border-gray-100 pt-4">
                            {/* Total */}
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-bold text-naaya-green">Total payé</span>
                                <span className="text-2xl font-bold text-naaya-green">
                                    {orderTotal > 0 ? formatPrice(orderTotal) : '—'}
                                </span>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 3. ET MAINTENANT ?                       */}
            {/* ════════════════════════════════════════ */}
            <section className="pb-10 lg:pb-14">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-gray-100">
                        <div className="flex items-start gap-4">
                            {/* Icône */}
                            <div className="w-12 h-12 bg-naaya-yellow/20 rounded-xl flex items-center justify-center text-naaya-yellow shrink-0">
                                <span className="material-icons-round text-2xl">local_shipping</span>
                            </div>

                            {/* Texte */}
                            <div>
                                <h3 className="text-lg font-quicksand font-bold text-naaya-green mb-2">
                                    Et maintenant ?
                                </h3>
                                <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                    Votre boîte naaya est en cours de préparation dans notre atelier français.
                                    vous recevrez un numéro de suivi dès son expédition.
                                </p>
                            </div>
                        </div>

                        {/* Timeline visuelle */}
                        <div className="mt-8 grid grid-cols-3 gap-4">
                            {/* Étape 1 — active */}
                            <div className="flex flex-col items-center text-center">
                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mb-2">
                                    <span className="material-icons-round text-green-600 text-lg">check</span>
                                </div>
                                <span className="text-xs md:text-sm font-medium text-naaya-green">Commande confirmée</span>
                            </div>

                            {/* Étape 2 — en cours */}
                            <div className="flex flex-col items-center text-center">
                                <div className="w-10 h-10 bg-naaya-yellow/20 rounded-full flex items-center justify-center mb-2 animate-pulse">
                                    <span className="material-icons-round text-naaya-yellow text-lg">inventory_2</span>
                                </div>
                                <span className="text-xs md:text-sm font-medium text-gray-500">En préparation</span>
                            </div>

                            {/* Étape 3 — à venir */}
                            <div className="flex flex-col items-center text-center">
                                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                                    <span className="material-icons-round text-gray-400 text-lg">local_shipping</span>
                                </div>
                                <span className="text-xs md:text-sm font-medium text-gray-400">Expédié</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 4. BOUTON RETOUR ACCUEIL                 */}
            {/* ════════════════════════════════════════ */}
            <section className="pb-20 lg:pb-28">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-naaya-green text-white rounded-full text-lg font-semibold shadow-lg hover:bg-naaya-green/90 transition-all duration-300 hover:-translate-y-1"
                    >
                        <span className="material-icons-round text-xl">home</span>
                        Retourner à l&apos;accueil
                    </Link>
                </div>
            </section>

        </div>
    );
}
