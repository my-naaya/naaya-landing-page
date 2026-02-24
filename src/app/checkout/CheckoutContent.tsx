'use client';

// =============================================
// CheckoutContent — Page de paiement /checkout
// =============================================
// Formulaire de commande complet :
// - Étape 1 : Identification (invité / login / social)
// - Étape 2 : Adresse de livraison
// - Étape 3 : Paiement (carte / Apple Pay / Google Pay)
// - Colonne droite : Résumé de commande (sticky)
// Connecté au CartContext pour les prix dynamiques.
// =============================================

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart, FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from '@/contexts/CartContext';

export default function CheckoutContent() {
    const { items, totalPrice, totalItems } = useCart();

    // ── Case newsletter ──
    const [newsletter, setNewsletter] = useState(false);

    // ── État du paiement ──
    // isLoading : empêche le double-clic et affiche un spinner
    // error : message d'erreur affiché sous le bouton
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // ── Calculs dynamiques ──
    const isFreeShipping = totalPrice >= FREE_SHIPPING_THRESHOLD;
    const shippingCost = isFreeShipping ? 0 : SHIPPING_COST;
    const orderTotal = totalPrice + shippingCost;

    // ── Formatage prix en euros (format français) ──
    function formatPrice(price: number): string {
        return price.toFixed(2).replace('.', ',') + ' €';
    }

    // ═══════════════════════════════════════════════════
    // handlePayment — Appel Stripe Checkout
    // ═══════════════════════════════════════════════════
    // 1. Envoie les articles du panier à la Cloud Function
    // 2. Reçoit l'URL de la page Stripe Checkout
    // 3. Redirige le navigateur vers Stripe
    // ═══════════════════════════════════════════════════
    async function handlePayment() {
        // Empêcher le double-clic
        if (isLoading) return;

        setIsLoading(true);
        setError(null);

        try {
            // Préparer les articles pour Stripe
            const stripeItems = items.map((item) => ({
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image,
            }));

            // Appeler la Cloud Function pour créer la session Stripe
            const response = await fetch('/api/create-checkout-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: stripeItems }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.error || 'Une erreur est survenue lors de la création du paiement.'
                );
            }

            // Rediriger vers la page Stripe Checkout
            window.location.href = data.url;
        } catch (err) {
            // Afficher le message d'erreur (casse correcte : majuscule en début de phrase)
            const message =
                err instanceof Error
                    ? err.message
                    : 'Une erreur inattendue est survenue. Veuillez réessayer.';
            setError(message);
            setIsLoading(false);
        }
    }

    // ── Redirection si panier vide (après montage client) ──
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);

    // Attendre le montage pour que le CartContext soit chargé
    if (mounted && items.length === 0) {
        return (
            <div className="bg-naaya-cream min-h-screen flex items-center justify-center px-4">
                <div className="text-center max-w-md mx-auto py-16">
                    {/* Illustration */}
                    <div className="relative w-40 h-40 mx-auto mb-8">
                        <div className="absolute inset-0 bg-naaya-green/5 rounded-full animate-pulse" />
                        <div className="absolute inset-4 bg-naaya-green/10 rounded-full flex items-center justify-center">
                            <span className="material-icons-round text-6xl text-naaya-green/30">
                                shopping_cart
                            </span>
                        </div>
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-naaya-green font-quicksand mb-3">
                        Votre panier est vide
                    </h1>
                    <p className="text-text-muted text-base md:text-lg mb-8 leading-relaxed">
                        Ajoutez des articles à votre panier avant de passer commande.
                    </p>
                    <Link
                        href="/panier"
                        className="inline-flex items-center gap-2 bg-naaya-green text-naaya-cream font-bold px-8 py-4 rounded-full text-base hover:bg-naaya-green/90 transition-all shadow-lg font-quicksand tracking-wide"
                    >
                        <span className="material-icons-round text-lg">shopping_bag</span>
                        Voir mon panier
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-naaya-cream min-h-screen">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">

                {/* ── Titre de la page ── */}
                <div className="pb-2 mb-6">
                    <h1 className="text-3xl md:text-4xl font-bold text-naaya-green font-quicksand mb-2">
                        Finaliser ma commande
                    </h1>
                    <p className="text-text-muted text-base md:text-lg">
                        Complétez vos informations pour valider votre achat en toute sécurité.
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

                    {/* ═══════════════════════════════════════════ */}
                    {/* COLONNE GAUCHE : Formulaire (60%)           */}
                    {/* ═══════════════════════════════════════════ */}
                    <div className="w-full lg:w-[60%] flex flex-col gap-8">

                        {/* ── Étape 1 : Identification ── */}
                        <section className="flex flex-col gap-4">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-naaya-terracotta text-white font-bold text-sm font-quicksand">
                                    1
                                </span>
                                <h2 className="text-xl font-bold text-naaya-green font-quicksand">
                                    Identification
                                </h2>
                            </div>
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-naaya-dark/5">
                                <div className="flex flex-col gap-4">
                                    {/* Boutons invité / connexion */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <button className="flex items-center justify-center gap-3 w-full py-3 px-4 border border-naaya-dark/10 rounded-xl hover:bg-naaya-cream/50 transition-colors group">
                                            <span className="material-symbols-outlined text-naaya-dark/60 group-hover:text-naaya-terracotta">person</span>
                                            <span className="font-semibold text-sm text-naaya-dark">Continuer en tant qu&apos;invité</span>
                                        </button>
                                        <button className="flex items-center justify-center gap-3 w-full py-3 px-4 bg-naaya-terracotta/10 border border-naaya-terracotta/20 rounded-xl hover:bg-naaya-terracotta/20 transition-colors text-naaya-terracotta">
                                            <span className="font-semibold text-sm">Se connecter</span>
                                        </button>
                                    </div>

                                    {/* Séparateur */}
                                    <div className="relative flex py-2 items-center">
                                        <div className="flex-grow border-t border-naaya-dark/10"></div>
                                        <span className="flex-shrink-0 mx-4 text-text-muted text-xs font-bold tracking-wider">
                                            Ou rejoindre avec
                                        </span>
                                        <div className="flex-grow border-t border-naaya-dark/10"></div>
                                    </div>

                                    {/* Boutons sociaux */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <button className="flex items-center justify-center gap-2 py-2.5 px-4 border border-naaya-dark/10 rounded-xl hover:bg-naaya-cream/50 transition-colors">
                                            {/* Icône Google simplifiée */}
                                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                            </svg>
                                            <span className="font-medium text-sm text-naaya-dark">Google</span>
                                        </button>
                                        <button className="flex items-center justify-center gap-2 py-2.5 px-4 border border-naaya-dark/10 rounded-xl hover:bg-naaya-cream/50 transition-colors">
                                            {/* Icône Facebook simplifiée */}
                                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2">
                                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                            </svg>
                                            <span className="font-medium text-sm text-naaya-dark">Facebook</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* ── Étape 2 : Adresse de livraison ── */}
                        <section className="flex flex-col gap-4">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-naaya-dark/10 text-naaya-dark font-bold text-sm font-quicksand">
                                    2
                                </span>
                                <h2 className="text-xl font-bold text-naaya-green font-quicksand">
                                    Adresse de livraison
                                </h2>
                            </div>
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-naaya-dark/5 flex flex-col gap-6">
                                {/* Méthode de livraison */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <label className="cursor-pointer relative">
                                        <input defaultChecked name="delivery_method" type="radio" className="peer sr-only" />
                                        <div className="p-4 rounded-xl border-2 border-naaya-dark/10 peer-checked:border-naaya-terracotta peer-checked:bg-naaya-terracotta/5 hover:bg-naaya-cream/50 transition-all h-full flex items-center gap-3">
                                            <span className="material-symbols-outlined text-naaya-dark/40 peer-checked:text-naaya-terracotta">home</span>
                                            <div>
                                                <p className="font-bold text-sm text-naaya-dark">Livraison à domicile</p>
                                                <p className="text-xs text-text-muted">2-3 jours ouvrés</p>
                                            </div>
                                        </div>
                                    </label>
                                    <label className="cursor-pointer relative">
                                        <input name="delivery_method" type="radio" className="peer sr-only" />
                                        <div className="p-4 rounded-xl border-2 border-naaya-dark/10 peer-checked:border-naaya-terracotta peer-checked:bg-naaya-terracotta/5 hover:bg-naaya-cream/50 transition-all h-full flex items-center gap-3">
                                            <span className="material-symbols-outlined text-naaya-dark/40 peer-checked:text-naaya-terracotta">storefront</span>
                                            <div>
                                                <p className="font-bold text-sm text-naaya-dark">Point relais</p>
                                                <p className="text-xs text-text-muted">Gratuit dès {FREE_SHIPPING_THRESHOLD}€</p>
                                            </div>
                                        </div>
                                    </label>
                                </div>

                                {/* Formulaire adresse */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-text-muted">Prénom</label>
                                        <input
                                            className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 px-4 text-naaya-dark outline-none transition-all"
                                            placeholder="Sarah"
                                            type="text"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-text-muted">Nom</label>
                                        <input
                                            className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 px-4 text-naaya-dark outline-none transition-all"
                                            placeholder="Dupont"
                                            type="text"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5 md:col-span-2">
                                        <label className="text-xs font-semibold text-text-muted">Adresse</label>
                                        <input
                                            className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 px-4 text-naaya-dark outline-none transition-all"
                                            placeholder="123 rue de Rivoli"
                                            type="text"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-text-muted">Code postal</label>
                                        <input
                                            className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 px-4 text-naaya-dark outline-none transition-all"
                                            placeholder="75001"
                                            type="text"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-text-muted">Ville</label>
                                        <input
                                            className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 px-4 text-naaya-dark outline-none transition-all"
                                            placeholder="Paris"
                                            type="text"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5 md:col-span-2">
                                        <label className="text-xs font-semibold text-text-muted">Numéro de téléphone</label>
                                        <input
                                            className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 px-4 text-naaya-dark outline-none transition-all"
                                            placeholder="+33 6 12 34 56 78"
                                            type="tel"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* ── Étape 3 : Paiement ── */}
                        <section className="flex flex-col gap-4 mb-8">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-naaya-dark/10 text-naaya-dark font-bold text-sm font-quicksand">
                                    3
                                </span>
                                <h2 className="text-xl font-bold text-naaya-green font-quicksand">
                                    Paiement
                                </h2>
                            </div>
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-naaya-dark/5 flex flex-col gap-6">
                                {/* Boutons paiement rapide */}
                                <div className="grid grid-cols-2 gap-4">
                                    <button className="flex items-center justify-center gap-2 py-3 px-4 bg-naaya-dark text-white rounded-xl hover:bg-naaya-dark/90 transition-colors font-semibold text-sm">
                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M17.72 7.85c-.22.16-.47.3-.74.4-.27.11-.56.16-.87.16-.61 0-1.13-.2-1.55-.59-.42-.39-.63-.9-.63-1.51 0-.62.21-1.13.63-1.53.42-.4.94-.6 1.55-.6.31 0 .6.05.87.16.27.1.52.25.74.43l-.57.57c-.31-.29-.68-.44-1.04-.44-.39 0-.73.14-1.01.43-.28.28-.42.64-.42 1.07 0 .43.14.78.42 1.07.28.28.62.43 1.01.43.4 0 .76-.15 1.09-.46l.52.44z" />
                                        </svg>
                                        Apple Pay
                                    </button>
                                    <button className="flex items-center justify-center gap-2 py-3 px-4 bg-white border border-naaya-dark/10 text-naaya-dark rounded-xl hover:bg-naaya-cream/50 transition-colors font-semibold text-sm">
                                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                        </svg>
                                        Google Pay
                                    </button>
                                </div>

                                {/* Séparateur */}
                                <div className="relative flex py-2 items-center">
                                    <div className="flex-grow border-t border-naaya-dark/10"></div>
                                    <span className="flex-shrink-0 mx-4 text-text-muted text-xs font-bold tracking-wider">
                                        Ou payer par carte
                                    </span>
                                    <div className="flex-grow border-t border-naaya-dark/10"></div>
                                </div>

                                {/* Formulaire de carte */}
                                <div className="flex flex-col gap-4">
                                    {/* Numéro de carte */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-text-muted">Numéro de carte</label>
                                        <div className="relative">
                                            <input
                                                className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 pl-4 pr-12 text-naaya-dark outline-none transition-all"
                                                placeholder="0000 0000 0000 0000"
                                                type="text"
                                            />
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-naaya-dark/30">
                                                <span className="material-symbols-outlined">credit_card</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expiration + CVC */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold text-text-muted">Expiration</label>
                                            <input
                                                className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 px-4 text-naaya-dark outline-none transition-all"
                                                placeholder="MM/AA"
                                                type="text"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold text-text-muted">CVC</label>
                                            <div className="relative">
                                                <input
                                                    className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 px-4 text-naaya-dark outline-none transition-all"
                                                    placeholder="123"
                                                    type="text"
                                                />
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-naaya-dark/30 cursor-help" title="3 chiffres au dos de la carte">
                                                    <span className="material-symbols-outlined text-[18px]">help</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Nom du titulaire */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-text-muted">Nom du titulaire</label>
                                        <input
                                            className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 px-4 text-naaya-dark outline-none transition-all"
                                            placeholder="Sarah Dupont"
                                            type="text"
                                        />
                                    </div>
                                </div>

                                {/* Badge sécurité vert */}
                                <div className="flex items-center justify-center gap-2 mt-2 bg-green-50 py-2.5 rounded-xl border border-green-100">
                                    <span className="material-symbols-outlined text-green-600 text-sm">lock</span>
                                    <span className="text-xs font-bold text-green-700 tracking-wide">
                                        Paiement 100% sécurisé et crypté
                                    </span>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* ═══════════════════════════════════════════ */}
                    {/* COLONNE DROITE : Résumé de commande (40%)   */}
                    {/* ═══════════════════════════════════════════ */}
                    <div className="w-full lg:w-[40%]">
                        <div className="lg:sticky lg:top-28">
                            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-naaya-dark/5 flex flex-col">

                                <h3 className="text-xl font-bold text-naaya-green font-quicksand mb-6">
                                    Résumé de commande
                                </h3>

                                {/* Liste des articles */}
                                <div className="flex flex-col gap-5 mb-6">
                                    {items.map((item) => (
                                        <div key={item.id} className="flex gap-4">
                                            {/* Image du produit */}
                                            <div className="w-20 h-20 flex-shrink-0 bg-naaya-cream rounded-xl overflow-hidden relative">
                                                <Image
                                                    src={item.image}
                                                    alt={item.name}
                                                    fill
                                                    className="object-cover"
                                                    sizes="80px"
                                                />
                                            </div>
                                            {/* Détails */}
                                            <div className="flex flex-col justify-between flex-grow min-w-0">
                                                <div>
                                                    <h4 className="font-bold text-naaya-dark font-quicksand leading-tight text-sm line-clamp-2">
                                                        {item.name}
                                                    </h4>
                                                </div>
                                                <div className="flex justify-between items-end">
                                                    <p className="text-sm text-text-muted">
                                                        Qté : {item.quantity}
                                                    </p>
                                                    <p className="font-bold text-naaya-dark font-quicksand">
                                                        {formatPrice(item.price * item.quantity)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t border-naaya-dark/10 my-2"></div>

                                {/* Code promo */}
                                <div className="py-4">
                                    <div className="flex gap-2">
                                        <input
                                            className="flex-grow rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 text-sm focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 px-4 py-2.5 text-naaya-dark outline-none transition-all"
                                            placeholder="Code promo"
                                            type="text"
                                        />
                                        <button className="px-5 py-2.5 bg-naaya-dark text-naaya-cream text-sm font-semibold rounded-xl hover:bg-naaya-dark/90 transition-colors font-quicksand">
                                            Appliquer
                                        </button>
                                    </div>
                                </div>

                                <div className="border-t border-naaya-dark/10 my-2"></div>

                                {/* Détail des prix */}
                                <div className="flex flex-col gap-3 py-4">
                                    {/* Sous-total */}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-text-muted">Sous-total ({totalItems} article{totalItems > 1 ? 's' : ''})</span>
                                        <span className="font-medium text-naaya-dark">{formatPrice(totalPrice)}</span>
                                    </div>
                                    {/* Livraison */}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-text-muted">Livraison</span>
                                        {isFreeShipping ? (
                                            <span className="font-bold text-naaya-green">Gratuit</span>
                                        ) : (
                                            <span className="font-medium text-naaya-dark">{formatPrice(shippingCost)}</span>
                                        )}
                                    </div>
                                    {/* TVA */}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-text-muted">TVA</span>
                                        <span className="font-medium text-text-muted">Incluse</span>
                                    </div>

                                    {/* Total */}
                                    <div className="flex justify-between items-center mt-2 pt-4 border-t border-naaya-dark/10">
                                        <span className="font-bold text-lg text-naaya-dark font-quicksand">Total</span>
                                        <span className="font-extrabold text-2xl text-naaya-terracotta font-quicksand">
                                            {formatPrice(orderTotal)}
                                        </span>
                                    </div>
                                </div>

                                {/* ── Case newsletter ── */}
                                <label className="flex items-start gap-3 mt-4 cursor-pointer group">
                                    <div className="relative flex-shrink-0 mt-0.5">
                                        <input
                                            type="checkbox"
                                            checked={newsletter}
                                            onChange={(e) => setNewsletter(e.target.checked)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-5 h-5 rounded-md border-2 border-naaya-dark/20 peer-checked:border-naaya-terracotta peer-checked:bg-naaya-terracotta transition-all flex items-center justify-center group-hover:border-naaya-terracotta/50">
                                            {newsletter && (
                                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-sm text-text-muted leading-snug group-hover:text-naaya-dark transition-colors">
                                        Recevoir nos idées d&apos;histoires et conseils d&apos;éveil chaque mois
                                    </span>
                                </label>

                                {/* ── Bouton principal (CTA) ── */}
                                <button
                                    onClick={handlePayment}
                                    disabled={isLoading}
                                    className={`w-full mt-6 bg-naaya-terracotta text-white font-bold py-4 px-6 rounded-full shadow-lg shadow-naaya-terracotta/20 transition-all transform flex items-center justify-center gap-2 font-quicksand tracking-wide text-base ${isLoading
                                        ? 'opacity-70 cursor-not-allowed'
                                        : 'hover:bg-naaya-terracotta/90 active:scale-[0.98] hover:shadow-xl hover:-translate-y-0.5'
                                        }`}
                                >
                                    {isLoading ? (
                                        <>
                                            {/* Spinner de chargement */}
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            <span>Traitement en cours...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Payer {formatPrice(orderTotal)}</span>
                                            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                                        </>
                                    )}
                                </button>

                                {/* Message d'erreur */}
                                {error && (
                                    <p className="text-center text-sm text-red-600 mt-3 bg-red-50 py-2 px-4 rounded-xl border border-red-100">
                                        {error}
                                    </p>
                                )}

                                {/* Réassurance sous le bouton */}
                                <p className="text-center text-xs text-text-muted mt-4 flex items-center justify-center gap-1.5">
                                    <span className="material-symbols-outlined text-[14px]">lock</span>
                                    Paiement 100% sécurisé et crypté
                                </p>
                            </div>

                            {/* Logos de paiement */}
                            <div className="mt-5 flex flex-col items-center gap-2">
                                <div className="flex items-center gap-4 opacity-40">
                                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Visa</span>
                                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Mastercard</span>
                                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Apple Pay</span>
                                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Klarna</span>
                                </div>
                                <p className="text-xs text-naaya-terracotta/70 font-medium">
                                    Payez en 3 fois avec Klarna disponible.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Bouton sticky mobile ── */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-naaya-cream/95 backdrop-blur-md border-t border-naaya-dark/10 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-text-muted">Total</span>
                    <span className="text-xl font-bold text-naaya-dark font-quicksand">
                        {formatPrice(orderTotal)}
                    </span>
                </div>
                <button
                    onClick={handlePayment}
                    disabled={isLoading}
                    className={`w-full bg-naaya-terracotta text-white font-bold py-4 rounded-full text-base transition-all shadow-lg font-quicksand tracking-wide flex items-center justify-center gap-2 ${isLoading
                        ? 'opacity-70 cursor-not-allowed'
                        : 'hover:bg-naaya-terracotta/90'
                        }`}
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            <span>Traitement en cours...</span>
                        </>
                    ) : (
                        <>
                            <span className="material-symbols-outlined text-[14px]">lock</span>
                            <span>Payer {formatPrice(orderTotal)}</span>
                        </>
                    )}
                </button>
                <p className="text-center text-[11px] text-naaya-terracotta/70 mt-1.5 font-medium">
                    Payez en 3 fois avec Klarna disponible.
                </p>
            </div>

            {/* Espace pour le bouton sticky mobile */}
            <div className="lg:hidden h-28" />
        </div>
    );
}
