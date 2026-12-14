"use client";

// =============================================
// Page Panier — /panier
// =============================================
// Page e-commerce optimisée pour la conversion.
// - Desktop : 2 colonnes (panier + résumé sticky)
// - Mobile : flux vertical + bouton sticky en bas
// - Barre de progression livraison gratuite
// - Carrousel "Order Bump" histoires
// - Section réassurance (paiement, livraison, SAV)
// - Vue "Panier Vide" avec CTA
// =============================================

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart, FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from '@/contexts/CartContext';
import type { CartItem } from '@/types/cart';
import { stories } from '@/data/stories';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
import {
    X,
    Minus,
    Plus,
    Check,
    ChevronLeft,
    ChevronRight,
    ShoppingBag,
    BookOpen,
    Lock,
    Truck,
    Headset,
    Sparkles,
    AlertCircle,
} from 'lucide-react';

export default function PanierPage() {
    const { items, removeItem, updateQuantity, addItem, totalPrice, totalItems } = useCart();

    const hasDepositItem = items.some(item => item.id === 'acompte-boite-naaya');
    const isDepositOnly = items.length > 0 && items.every(item => item.id === 'acompte-boite-naaya');
    const isMixedCart = hasDepositItem && !isDepositOnly;

    // Calcul du seuil de livraison gratuite
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totalPrice);
    const progressPercent = Math.min(100, (totalPrice / FREE_SHIPPING_THRESHOLD) * 100);
    const isFreeShipping = totalPrice >= FREE_SHIPPING_THRESHOLD;

    // Frais de livraison (0 € aujourd'hui pour l'acompte seul, reporté au solde selon CGV art. 5)
    const shippingCost = isDepositOnly ? 0 : (isFreeShipping ? 0 : SHIPPING_COST);
    const orderTotal = totalPrice + shippingCost;

    // ── Si le panier est vide, afficher la vue dédiée ──
    if (items.length === 0) {
        return <EmptyCart />;
    }

    return (
        <div className="bg-naaya-cream min-h-screen">
            {/* ── Barre de progression livraison gratuite ── */}
            <FreeShippingBar
                remaining={remaining}
                progressPercent={progressPercent}
                isFreeShipping={isFreeShipping}
            />

            {/* ── Contenu principal : 2 colonnes desktop ── */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10">
                <h1 className="text-3xl md:text-4xl font-bold text-naaya-dark font-heading mb-6 md:mb-8">
                    Mon Panier
                    <span className="text-lg md:text-xl font-normal text-text-muted ml-2">
                        ({totalItems} article{totalItems > 1 ? 's' : ''})
                    </span>
                </h1>

                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
                    {/* ── Colonne gauche : Liste + Order Bump ── */}
                    <div className="flex-1 min-w-0">
                        {/* Alerte panier mixte si acompte combiné à d'autres articles */}
                        {isMixedCart && (
                            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 md:p-5 text-sm flex items-start gap-3 mb-6 shadow-sm">
                                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-bold text-base font-body">Panier mixte non autorisé</p>
                                    <p className="text-xs md:text-sm text-amber-800 mt-1 leading-relaxed">
                                        La réservation avec acompte (30 €) doit être commandée seule afin de garantir le suivi de la file de fabrication. Veuillez finaliser votre réservation séparément des autres articles.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Liste des articles */}
                        <div className="space-y-4 md:space-y-6">
                            {items.map((item) => (
                                <CartItemCard
                                    key={item.id}
                                    item={item}
                                    onUpdateQuantity={updateQuantity}
                                    onRemove={removeItem}
                                />
                            ))}
                        </div>

                        {/* ── Section Order Bump : Carrousel d'histoires ── */}
                        <OrderBumpCarousel onAddItem={addItem} cartItemIds={items.map(i => i.id)} />
                    </div>

                    {/* ── Colonne droite : Résumé de commande (sticky desktop) ── */}
                    <div className="w-full lg:w-[380px] lg:flex-shrink-0">
                        <div className="lg:sticky lg:top-28">
                            <OrderSummary
                                subtotal={totalPrice}
                                shippingCost={shippingCost}
                                isFreeShipping={isFreeShipping}
                                isDepositOnly={isDepositOnly}
                                isMixedCart={isMixedCart}
                                total={orderTotal}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Bouton sticky mobile (visible uniquement sur mobile) ── */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-naaya-cream/95 backdrop-blur-md border-t border-naaya-dark/10 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-text-muted">Total</span>
                    <span className="text-xl font-bold text-naaya-dark font-body">
                        {orderTotal.toFixed(2).replace('.', ',')}€
                    </span>
                </div>
                {isMixedCart ? (
                    <button
                        disabled
                        className="w-full bg-gray-200 text-gray-500 font-bold py-4 min-h-[48px] rounded-full text-sm cursor-not-allowed font-body flex items-center justify-center gap-2"
                    >
                        <AlertCircle className="w-4 h-4 text-naaya-terracotta" />
                        <span>Commande mixte non autorisée</span>
                    </button>
                ) : (
                    <Link
                        href="/checkout"
                        className={`w-full bg-naaya-green text-naaya-cream font-bold py-4 min-h-[48px] text-base hover:bg-naaya-green/90 font-body tracking-wide gap-2 ${HAND_DRAWN_CTA_BASE}`}
                    >
                        <HandDrawnPillOutline strokeColor="#fffce8" />
                        <span className="relative z-10">Passer Commande</span>
                    </Link>
                )}
            </div>

            {/* Espace pour ne pas que le contenu soit caché par le bouton sticky mobile */}
            <div className="lg:hidden h-28" />
        </div>
    );
}

// ═══════════════════════════════════════════════
// ── Sous-composants ──
// ═══════════════════════════════════════════════

/**
 * Barre de progression pour la livraison gratuite.
 * S'affiche en haut de la page avec une barre qui se remplit.
 */
function FreeShippingBar({
    remaining,
    progressPercent,
    isFreeShipping,
}: {
    remaining: number;
    progressPercent: number;
    isFreeShipping: boolean;
}) {
    return (
        <div className="bg-naaya-green/5 border-b border-naaya-green/10">
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4">
                {/* Texte dynamique */}
                <p className="text-center text-sm md:text-base font-medium text-naaya-dark mb-2">
                    {isFreeShipping ? (
                        <span className="text-naaya-green">
                            🎉 Livraison gratuite débloquée !
                        </span>
                    ) : (
                        <span>
                            🚚 Plus que{' '}
                            <strong className="text-naaya-terracotta">
                                {remaining.toFixed(2).replace('.', ',')}€
                            </strong>{' '}
                            pour débloquer la livraison gratuite !
                        </span>
                    )}
                </p>
                {/* Barre de progression */}
                <div className="w-full h-2 md:h-2.5 bg-naaya-dark/10 rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                            width: `${progressPercent}%`,
                            background: isFreeShipping
                                ? 'linear-gradient(90deg, #2d6831, #469c4b)'
                                : 'linear-gradient(90deg, #e96652, #fbe09f)',
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

/**
 * Carte d'un article dans le panier.
 * Affiche image, nom, prix, boutons quantité, bouton suppression.
 */
function CartItemCard({
    item,
    onUpdateQuantity,
    onRemove,
}: {
    item: CartItem;
    onUpdateQuantity: (id: string, quantity: number) => void;
    onRemove: (id: string) => void;
}) {
    return (
        <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-naaya-dark/5 flex flex-col sm:flex-row gap-4 md:gap-6 items-start group hover:shadow-md transition-shadow">
            <div className="flex gap-4 w-full sm:w-auto items-start">
                {/* Image du produit */}
                <div className="relative w-20 h-20 md:w-28 md:h-28 rounded-xl overflow-hidden flex-shrink-0 bg-naaya-cream">
                    <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 80px, 112px"
                    />
                </div>

                {/* Titre & suppression sur mobile */}
                <div className="flex-1 min-w-0 sm:hidden">
                    <div className="flex justify-between items-start gap-1">
                        <h3 className="font-heading font-bold text-base text-naaya-dark leading-tight line-clamp-2">
                            {item.name}
                        </h3>
                        {/* Bouton supprimer (Zone tactile 44x44px minimum) */}
                        <button
                            onClick={() => onRemove(item.id)}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-naaya-dark/40 hover:text-red-500 transition-colors -mr-2 -mt-2 cursor-pointer"
                            aria-label={`Supprimer ${item.name}`}
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <p className="text-xs text-text-muted mt-1">
                        {item.price.toFixed(2).replace('.', ',')}€ / unité
                    </p>
                </div>
            </div>

            {/* Infos du produit */}
            <div className="flex-1 min-w-0 w-full">
                <div className="hidden sm:flex justify-between items-start gap-2">
                    <h3 className="font-heading font-bold text-base md:text-lg text-naaya-dark leading-tight line-clamp-2">
                        {item.name}
                    </h3>
                    {/* Bouton supprimer desktop */}
                    <button
                        onClick={() => onRemove(item.id)}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-naaya-dark/40 hover:text-red-500 transition-colors p-2 cursor-pointer"
                        aria-label={`Supprimer ${item.name}`}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Badge de personnalisation naaya si présent */}
                {item.customization && (
                    <div className="mt-2.5 p-3 rounded-xl bg-naaya-cream/80 border border-naaya-dark/10 text-xs text-naaya-dark flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-naaya-terracotta flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0 leading-relaxed">
                            <p className="font-bold text-naaya-dark font-body text-sm">
                                Conte personnalisé pour {item.customization.childName}
                            </p>
                            <p className="text-stone-600 mt-0.5">
                                Thème : <span className="font-semibold text-naaya-dark">{item.customization.theme}</span> · Univers : <span className="font-semibold text-naaya-dark">{item.customization.culture}</span> ({item.customization.ageGroup})
                            </p>
                        </div>
                    </div>
                )}

                {/* Prix unitaire desktop */}
                <p className="hidden sm:block text-sm text-text-muted mt-2">
                    {item.price.toFixed(2).replace('.', ',')}€ / unité
                </p>

                {/* Contrôles quantité + prix total */}
                <div className="flex items-center justify-between mt-3 md:mt-4 pt-2 border-t sm:border-t-0 border-naaya-dark/5">
                    {/* Sélecteur de quantité tactile (hauteur 48px) */}
                    <div className="flex items-center gap-0 bg-naaya-cream rounded-full border border-naaya-dark/10 h-12">
                        <button
                            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-12 h-12 flex items-center justify-center text-naaya-dark hover:text-naaya-terracotta disabled:opacity-30 disabled:cursor-not-allowed transition-colors rounded-l-full cursor-pointer"
                            aria-label="Diminuer la quantité"
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-10 text-center font-bold text-naaya-dark font-body text-base select-none">
                            {item.quantity}
                        </span>
                        <button
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            className="w-12 h-12 flex items-center justify-center text-naaya-dark hover:text-naaya-terracotta transition-colors rounded-r-full cursor-pointer"
                            aria-label="Augmenter la quantité"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Prix total de la ligne */}
                    <span className="font-body font-bold text-lg md:text-xl text-naaya-dark">
                        {(item.price * item.quantity).toFixed(2).replace('.', ',')}€
                    </span>
                </div>
            </div>
        </div>
    );
}

/**
 * Carrousel "Order Bump" — Enrichissez sa bibliothèque d'histoires.
 * Affiche les histoires comme suggestions d'achat supplémentaire.
 */
function OrderBumpCarousel({
    onAddItem,
    cartItemIds,
}: {
    onAddItem: (item: { id: string; name: string; price: number; quantity: number; image: string }) => void;
    cartItemIds: string[];
}) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [addedIds, setAddedIds] = useState<string[]>([]);

    // Filtrer les histoires pas encore dans le panier
    const availableStories = stories.filter(
        (s) => !cartItemIds.includes(s.slug) && !cartItemIds.includes(s.id) && !cartItemIds.includes(`story-${s.id}`)
    );

    // Pas d'histoires à suggérer
    if (availableStories.length === 0) return null;

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const scrollAmount = 280;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth',
            });
        }
    };

    const handleAdd = (story: typeof stories[0]) => {
        // Extraire le prix numérique depuis la chaîne "4,90€"
        const numericPrice = parseFloat(story.price.replace(',', '.').replace('€', ''));
        onAddItem({
            id: story.slug,
            name: story.title,
            price: numericPrice,
            quantity: 1,
            image: story.image,
        });
        // Animation de feedback
        setAddedIds(prev => [...prev, story.slug]);
        setTimeout(() => {
            setAddedIds(prev => prev.filter(id => id !== story.slug));
        }, 1500);
    };

    return (
        <div className="mt-8 md:mt-12">
            {/* Titre de la section */}
            <div className="flex items-center justify-between mb-4 md:mb-6">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold text-naaya-dark font-heading">
                        ✨ Enrichissez sa bibliothèque d&apos;histoires
                    </h2>
                    <p className="text-sm text-text-muted mt-1">
                        Des histoires audio à ajouter d&apos;un clic
                    </p>
                </div>
                {/* Boutons de navigation du carrousel (desktop) */}
                <div className="hidden md:flex items-center gap-2">
                    <button
                        onClick={() => scroll('left')}
                        className="w-10 h-10 rounded-full bg-white border border-naaya-dark/10 flex items-center justify-center hover:bg-naaya-cream transition-colors shadow-sm"
                        aria-label="Défiler à gauche"
                    >
                        <ChevronLeft className="w-5 h-5 text-naaya-dark" />
                    </button>
                    <button
                        onClick={() => scroll('right')}
                        className="w-10 h-10 rounded-full bg-white border border-naaya-dark/10 flex items-center justify-center hover:bg-naaya-cream transition-colors shadow-sm"
                        aria-label="Défiler à droite"
                    >
                        <ChevronRight className="w-5 h-5 text-naaya-dark" />
                    </button>
                </div>
            </div>

            {/* Carrousel horizontal */}
            <div
                ref={scrollRef}
                className="flex gap-4 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {availableStories.slice(0, 8).map((story) => {
                    const isJustAdded = addedIds.includes(story.slug);
                    return (
                        <div
                            key={story.slug}
                            className="flex-shrink-0 w-56 md:w-64 snap-start"
                        >
                            <div className="bg-white rounded-2xl overflow-hidden border border-naaya-dark/5 shadow-sm hover:shadow-md transition-all group">
                                {/* Illustration miniature */}
                                <div className="relative aspect-[4/3] overflow-hidden bg-naaya-cream">
                                    <Image
                                        src={story.image}
                                        alt={`Illustration de ${story.title}`}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        sizes="(max-width: 768px) 224px, 256px"
                                    />
                                    {/* Badge catégorie */}
                                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-naaya-dark font-body">
                                            {story.category}
                                        </span>
                                    </div>
                                </div>
                                {/* Infos de la carte */}
                                <div className="p-3 md:p-4">
                                    <h4 className="font-heading font-bold text-sm md:text-base text-naaya-dark leading-tight line-clamp-1">
                                        {story.title}
                                    </h4>
                                    <div className="flex items-center justify-between mt-2 md:mt-3">
                                        <span className="font-body font-bold text-naaya-terracotta text-base">
                                            {story.price}
                                        </span>
                                        <button
                                            onClick={() => handleAdd(story)}
                                            disabled={isJustAdded}
                                            className={`flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs font-bold transition-all font-body cursor-pointer ${isJustAdded
                                                    ? 'bg-naaya-green text-naaya-cream scale-95'
                                                    : 'bg-naaya-terracotta text-white hover:bg-naaya-terracotta/90 hover:scale-105 active:scale-95 shadow-sm'
                                                }`}
                                        >
                                            {isJustAdded
                                                ? <Check className="w-3.5 h-3.5" />
                                                : <Plus className="w-3.5 h-3.5" />
                                            }
                                            {isJustAdded ? 'Ajouté' : 'Ajouter'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/**
 * Résumé de commande (colonne droite desktop).
 * Affiche sous-total, livraison, total, bouton validation, réassurance.
 */
function OrderSummary({
    subtotal,
    shippingCost,
    isFreeShipping,
    isDepositOnly = false,
    isMixedCart = false,
    total,
}: {
    subtotal: number;
    shippingCost: number;
    isFreeShipping: boolean;
    isDepositOnly?: boolean;
    isMixedCart?: boolean;
    total: number;
}) {
    return (
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-naaya-dark/5">
            <h2 className="text-xl font-bold text-naaya-dark font-heading mb-6">
                Résumé de commande
            </h2>

            {/* Lignes de prix */}
            <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Sous-total</span>
                    <span className="font-medium text-naaya-dark">
                        {subtotal.toFixed(2).replace('.', ',')}€
                    </span>
                </div>
                <div className="flex justify-between text-sm items-center">
                    <span className="text-text-muted">Livraison</span>
                    {isDepositOnly ? (
                        <span className="font-bold text-naaya-green">0,00 € aujourd&apos;hui</span>
                    ) : isFreeShipping ? (
                        <span className="font-bold text-naaya-green">GRATUIT</span>
                    ) : (
                        <span className="font-medium text-naaya-dark">
                            {shippingCost.toFixed(2).replace('.', ',')}€
                        </span>
                    )}
                </div>
                {isDepositOnly && (
                    <p className="text-xs text-text-muted italic bg-naaya-cream/60 p-2.5 rounded-lg border border-naaya-dark/5 leading-relaxed">
                        📦 <strong>Frais de port :</strong> reportés sur le lien de paiement du solde de 39,99 € avant expédition (CGV art. 5).
                    </p>
                )}
            </div>

            {/* Séparateur */}
            <div className="border-t border-naaya-dark/10 my-4" />

            {/* Total */}
            <div className="flex justify-between items-center mb-6">
                <span className="text-lg font-bold text-naaya-dark font-body">Total</span>
                <span className="text-2xl font-bold text-naaya-dark font-body">
                    {total.toFixed(2).replace('.', ',')}€
                </span>
            </div>

            {/* Bouton de validation (visible uniquement sur desktop) */}
            {isMixedCart ? (
                <div className="hidden lg:block w-full">
                    <button 
                        disabled
                        className="w-full bg-gray-200 text-gray-500 font-bold py-4 min-h-[48px] rounded-full text-sm cursor-not-allowed font-body flex items-center justify-center gap-2"
                    >
                        <AlertCircle className="w-4 h-4 text-naaya-terracotta" />
                        <span>Commande mixte non autorisée</span>
                    </button>
                    <p className="text-xs text-naaya-terracotta mt-2 text-center font-medium">
                        L&apos;acompte de précommande doit être commandé séparément des autres articles.
                    </p>
                </div>
            ) : (
                <Link 
                    href="/checkout"
                    className={`hidden lg:inline-flex w-full bg-naaya-green text-naaya-cream font-bold py-4 min-h-[48px] text-base hover:bg-naaya-green/90 font-body tracking-wide ${HAND_DRAWN_CTA_BASE}`}
                >
                    <HandDrawnPillOutline strokeColor="#fffce8" />
                    <span className="relative z-10">Passer Commande</span>
                </Link>
            )}

            {/* ── Section réassurance ── */}
            <div className="mt-6 pt-6 border-t border-naaya-dark/10 space-y-4">
                {/* Paiement sécurisé */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-naaya-green/10 flex items-center justify-center flex-shrink-0">
                        <Lock className="w-5 h-5 text-naaya-green" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-naaya-dark">Paiement sécurisé</p>
                        <p className="text-xs text-text-muted">CB, Visa, Mastercard, Apple Pay</p>
                    </div>
                </div>

                {/* Expédition rapide */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-naaya-terracotta/10 flex items-center justify-center flex-shrink-0">
                        <Truck className="w-5 h-5 text-naaya-terracotta" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-naaya-dark">Expédition sous 48h</p>
                        <p className="text-xs text-text-muted">Livraison soignée et suivie</p>
                    </div>
                </div>

                {/* SAV français */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent-sand/40 flex items-center justify-center flex-shrink-0">
                        <Headset className="w-5 h-5 text-naaya-dark" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-naaya-dark">SAV basé en France</p>
                        <p className="text-xs text-text-muted">Réponse sous 24h, 100% en français</p>
                    </div>
                </div>
            </div>

            {/* Logos de paiement simulés */}
            <div className="mt-6 pt-4 border-t border-naaya-dark/10 flex items-center justify-center gap-4">
                <div className="flex items-center gap-3 opacity-50">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Visa</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Mastercard</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Apple Pay</span>
                </div>
            </div>
        </div>
    );
}

/**
 * Vue "Panier Vide" — Affichée quand il n'y a aucun article.
 * Design esthétique avec illustration et CTA vers le produit phare.
 */
function EmptyCart() {
    return (
        <div className="bg-naaya-cream min-h-screen flex items-center justify-center px-4">
            <div className="text-center max-w-md mx-auto py-16">
                {/* Illustration stylisée */}
                <div className="relative w-40 h-40 mx-auto mb-8">
                    <div className="absolute inset-0 bg-naaya-green/5 rounded-full animate-pulse" />
                    <div className="absolute inset-4 bg-naaya-green/10 rounded-full flex items-center justify-center">
                        <ShoppingBag className="w-16 h-16 text-naaya-green/30" />
                    </div>
                </div>

                {/* Message */}
                <h1 className="text-2xl md:text-3xl font-bold text-naaya-dark font-heading mb-3">
                    Votre panier est vide
                </h1>
                <p className="text-text-muted text-base md:text-lg mb-8 leading-relaxed">
                    Découvrez la boîte à histoires naaya et offrez à vos enfants un voyage sonore magique ✨
                </p>

                {/* Bouton CTA */}
                <Link
                    href="/boutique/"
                    className={`${HAND_DRAWN_CTA_BASE} gap-2 bg-naaya-green text-naaya-cream font-bold px-8 py-4 text-base hover:bg-naaya-green/90 font-body tracking-wide`}
                >
                    <HandDrawnPillOutline strokeColor="#fffce8" />
                    <BookOpen className="relative z-10 w-5 h-5" />
                    <span className="relative z-10">Découvrir la boîte naaya</span>
                </Link>

                {/* Lien retour */}
                <div className="mt-6">
                    <Link
                        href="/"
                        className="text-sm text-text-muted hover:text-naaya-terracotta transition-colors font-medium"
                    >
                        ← Retour à l&apos;accueil
                    </Link>
                </div>
            </div>
        </div>
    );
}
