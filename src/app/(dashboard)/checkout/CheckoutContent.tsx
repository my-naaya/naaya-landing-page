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

import { useEffect, useState, useMemo, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart, FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from '@/contexts/CartContext';
import { auth, googleProvider } from '@/lib/firebase';
import { signInWithPopup, FacebookAuthProvider, type AuthError, onAuthStateChanged, signOut } from 'firebase/auth';
import { createCheckoutSession, type StripeCheckoutItem } from '@/services/stripe';
import { ShoppingCart, ShoppingBag, User, Home, Store, ArrowRight, Lock, CheckCircle, Mail, Sparkles, AlertCircle } from 'lucide-react';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

export default function CheckoutContent() {
    const { items, totalPrice, totalItems } = useCart();

    // ── États Auth & Email ──
    const [user, setUser] = useState<any>(null);
    const [email, setEmail] = useState('');

    // ── Case newsletter & CGV ──
    const [newsletter, setNewsletter] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [promoCode, setPromoCode] = useState('');

    // ── État du paiement (React 19) ──
    // isPending : Géré automatiquement par React 19 pour les transitions asynchrones.
    // Cela rend l'interface plus réactive qu'un simple setState bloquant.
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    // ── État pour les connexions sociales ──
    const [socialLoading, setSocialLoading] = useState<'google' | 'facebook' | null>(null);
    const [socialError, setSocialError] = useState<string | null>(null);

    // Écouter en temps réel le statut d'authentification
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (currentUser?.email) {
                setEmail(currentUser.email);
            }
        });
        return () => unsubscribe();
    }, []);

    // ═══════════════════════════════════════════════════
    // handleGoogleLogin — Connexion via Google
    // ═══════════════════════════════════════════════════
    async function handleGoogleLogin() {
        if (socialLoading) return;
        setSocialLoading('google');
        setSocialError(null);
        try {
            // Ouvre la popup Google et connecte l'utilisateur via Firebase Auth
            await signInWithPopup(auth, googleProvider);
            // Connexion réussie — l'utilisateur est maintenant authentifié
        } catch (err) {
            const firebaseErr = err as AuthError;
            // "popup-closed-by-user" signifie que l'utilisateur a fermé la fenêtre volontairement
            if (firebaseErr.code !== 'auth/popup-closed-by-user') {
                setSocialError('Connexion Google échouée. Veuillez réessayer.');
            }
        } finally {
            setSocialLoading(null);
        }
    }

    // ═══════════════════════════════════════════════════
    // handleFacebookLogin — Connexion via Facebook
    // ═══════════════════════════════════════════════════
    async function handleFacebookLogin() {
        if (socialLoading) return;
        setSocialLoading('facebook');
        setSocialError(null);
        try {
            // Création du fournisseur Facebook
            const facebookProvider = new FacebookAuthProvider();
            // Ouvre la popup Facebook et connecte l'utilisateur via Firebase Auth
            await signInWithPopup(auth, facebookProvider);
            // Connexion réussie
        } catch (err) {
            const firebaseErr = err as AuthError;
            if (firebaseErr.code !== 'auth/popup-closed-by-user') {
                setSocialError('Connexion Facebook échouée. Vérifiez que la connexion Facebook est activée pour ce site.');
            }
        } finally {
            setSocialLoading(null);
        }
    }

    // ── Détection de la réservation avec acompte et du panier mixte ──
    const hasDepositItem = useMemo(() => items.some(it => it.id === 'acompte-boite-naaya'), [items]);
    const hasOtherItems = useMemo(() => items.some(it => it.id !== 'acompte-boite-naaya'), [items]);
    const isDepositOnly = hasDepositItem && !hasOtherItems;
    const isMixedCart = hasDepositItem && hasOtherItems;

    // ── Calculs dynamiques (mémoïsés) ──
    // Évite le recalcul des frais de port et du total lors d'autres changements d'état (ex: newsletter)
    const { isFreeShipping, shippingCost, orderTotal } = useMemo(() => {
        // Règle CGV Art. 5 : Pour une réservation avec acompte seule, aucun frais de livraison immédiat
        if (isDepositOnly) {
            return {
                isFreeShipping: false,
                shippingCost: 0,
                orderTotal: totalPrice, // Exactement 30,00 € pour 1 acompte
            };
        }

        const free = totalPrice >= FREE_SHIPPING_THRESHOLD;
        const cost = free ? 0 : SHIPPING_COST;
        return {
            isFreeShipping: free,
            shippingCost: cost,
            orderTotal: totalPrice + cost,
        };
    }, [totalPrice, isDepositOnly]);

    // ── Articles formatés pour Stripe (mémoïsés) ──
    // Prévient un re-mapping inutile à chaque rendu (optimisation React)
    const stripeItems: StripeCheckoutItem[] = useMemo(() => {
        return items.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            customization: item.customization,
        }));
    }, [items]);

    // ── Formatage prix en euros (format français) ──
    function formatPrice(price: number): string {
        return price.toFixed(2).replace('.', ',') + ' €';
    }

    // ═══════════════════════════════════════════════════
    // handlePayment — Appel Stripe Checkout via service centralisé
    // ═══════════════════════════════════════════════════
    // Utilise src/services/stripe.ts pour appeler la Cloud Function.
    // Plus aucun fetch() direct dans ce composant.
    // ═══════════════════════════════════════════════════
    function handlePayment() {
        if (isPending) return;
        setError(null);

        // Validation e-mail si invité
        if (!user && !email.trim()) {
            setError("Veuillez saisir votre adresse e-mail pour le suivi de votre commande.");
            return;
        }

        if (!user) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
                setError("Veuillez saisir une adresse e-mail valide.");
                return;
            }
        }

        // ── Validation Panier Mixte : Acompte seul autorisé ──
        if (isMixedCart) {
            setError("La réservation avec acompte (30 €) ne peut pas être combinée avec d'autres articles. Veuillez finaliser votre réservation séparément.");
            return;
        }

        // ── Validation des CGV obligatoires (Art. L. 221-14 Code de la consommation) ──
        if (!acceptedTerms) {
            setError("Veuillez accepter les Conditions Générales de Vente pour pouvoir passer commande.");
            return;
        }

        startTransition(async () => {
            try {
                // Sauvegarde locale des articles et personnalisations pour la page /success
                if (typeof window !== 'undefined') {
                    const pendingOrderData = {
                        items: items.map((it) => ({
                            id: it.id,
                            name: it.name,
                            price: it.price,
                            quantity: it.quantity,
                            image: it.image,
                            customization: it.customization,
                        })),
                        totalPrice: orderTotal,
                        email: email.trim() || user?.email || '',
                        createdAt: Date.now(),
                    };
                    localStorage.setItem('naaya_pending_order', JSON.stringify(pendingOrderData));
                }

                // Appel via le service centralisé (plus de fetch direct ici)
                const { url } = await createCheckoutSession({
                    items: stripeItems,
                    newsletter,
                    firebaseUID: auth.currentUser?.uid || undefined,
                    email: email.trim() || undefined,
                });
                // Rediriger vers la page Stripe Checkout
                window.location.href = url;
            } catch (err) {
                const message =
                    err instanceof Error
                        ? err.message
                        : 'Une erreur inattendue est survenue. Veuillez réessayer.';
                setError(message);
            }
        });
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
                            <ShoppingCart className="w-16 h-16 text-naaya-green/30" />
                        </div>
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-naaya-green font-heading mb-3">
                        Votre panier est vide
                    </h1>
                    <p className="text-text-muted text-base md:text-lg mb-8 leading-relaxed">
                        Ajoutez des articles à votre panier avant de passer commande.
                    </p>
                    <Link
                        href="/panier"
                        className={`${HAND_DRAWN_CTA_BASE} gap-2 bg-naaya-green text-naaya-cream font-bold px-8 py-4 text-base hover:bg-naaya-green/90 font-body tracking-wide`}
                    >
                        <HandDrawnPillOutline strokeColor="#fffce8" />
                        <ShoppingBag className="relative z-10 w-5 h-5" />
                        <span className="relative z-10">Voir mon panier</span>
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
                    <h1 className="text-3xl md:text-4xl font-bold text-naaya-green font-heading mb-2">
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
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-naaya-terracotta text-white font-bold text-sm font-body">
                                    1
                                </span>
                                <h2 className="text-xl font-bold text-naaya-green font-heading">
                                    Identification
                                </h2>
                            </div>
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-naaya-dark/5">
                                {user ? (
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-naaya-green/5 border border-naaya-green/10 rounded-xl">
                                        <div className="flex items-center gap-3">
                                            <CheckCircle className="w-6 h-6 text-naaya-green" />
                                            <div>
                                                <p className="text-sm font-bold text-naaya-dark">Connecté à votre compte</p>
                                                <p className="text-xs text-text-muted">{user.email}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => signOut(auth)}
                                            className="text-xs font-bold text-naaya-terracotta hover:underline text-left font-body"
                                        >
                                            Changer de compte
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-5">
                                        {/* E-mail invité */}
                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="checkout-email" className="text-xs font-semibold text-text-muted">Adresse e-mail (pour le suivi de votre commande)</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-naaya-dark/30" />
                                                <input
                                                    id="checkout-email"
                                                    className="w-full rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 h-12 pl-10 pr-4 text-naaya-dark outline-none transition-all text-sm"
                                                    placeholder="votre@email.com"
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        {/* Séparateur */}
                                        <div className="relative flex py-2 items-center">
                                            <div className="flex-grow border-t border-naaya-dark/10"></div>
                                            <span className="flex-shrink-0 mx-4 text-text-muted text-xs font-bold tracking-wider">
                                                Ou connectez-vous avec
                                            </span>
                                            <div className="flex-grow border-t border-naaya-dark/10"></div>
                                        </div>

                                        {/* Boutons sociaux */}
                                        <div className="grid grid-cols-2 gap-4">
                                            {/* Bouton Google */}
                                            <button
                                                onClick={handleGoogleLogin}
                                                disabled={socialLoading !== null}
                                                className={`flex items-center justify-center gap-2 py-2.5 px-4 border border-naaya-dark/10 rounded-xl transition-colors ${socialLoading === 'google'
                                                    ? 'opacity-70 cursor-not-allowed bg-naaya-cream/30'
                                                    : 'hover:bg-naaya-cream/50'
                                                    }`}
                                            >
                                                {socialLoading === 'google' ? (
                                                    <svg className="animate-spin h-5 w-5 text-naaya-dark/40" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                                    </svg>
                                                )}
                                                <span className="font-medium text-sm text-naaya-dark">Google</span>
                                            </button>

                                            {/* Bouton Facebook */}
                                            <button
                                                onClick={handleFacebookLogin}
                                                disabled={socialLoading !== null}
                                                className={`flex items-center justify-center gap-2 py-2.5 px-4 border border-naaya-dark/10 rounded-xl transition-colors ${socialLoading === 'facebook'
                                                    ? 'opacity-70 cursor-not-allowed bg-naaya-cream/30'
                                                    : 'hover:bg-naaya-cream/50'
                                                    }`}
                                            >
                                                {socialLoading === 'facebook' ? (
                                                    <svg className="animate-spin h-5 w-5 text-[#1877F2]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2">
                                                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                                    </svg>
                                                )}
                                                <span className="font-medium text-sm text-naaya-dark">Facebook</span>
                                            </button>
                                        </div>

                                        {socialError && (
                                            <p className="text-center text-xs text-red-600 bg-red-50 py-2 px-4 rounded-xl border border-red-100">
                                                {socialError}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* ── Étape 2 : Adresse de livraison ── */}
                        <section className="flex flex-col gap-4">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-naaya-dark/10 text-naaya-dark font-bold text-sm font-body">
                                    2
                                </span>
                                <h2 className="text-xl font-bold text-naaya-green font-heading">
                                    Adresse de livraison
                                </h2>
                            </div>
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-naaya-dark/5 flex flex-col gap-4">
                                <div className="flex items-start gap-4 p-5 bg-naaya-cream rounded-xl border border-naaya-terracotta/10">
                                    <Lock className="w-6 h-6 text-naaya-terracotta flex-shrink-0 mt-0.5" />
                                    <div className="flex flex-col gap-1">
                                        <p className="font-semibold text-sm text-naaya-dark leading-relaxed">
                                            Votre adresse de livraison et vos coordonnées seront collectées de manière sécurisée sur la page de paiement Stripe. Vous n&apos;avez rien à saisir ici.
                                        </p>
                                        <p className="text-xs text-text-muted">
                                            Vous pourrez choisir votre adresse postale de livraison et votre numéro de téléphone (requis pour le transporteur) à l&apos;étape suivante.
                                        </p>
                                    </div>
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

                                <h3 className="text-xl font-bold text-naaya-green font-heading mb-6">
                                    Résumé de commande
                                </h3>

                                {/* Liste des articles */}
                                <div className="flex flex-col gap-5 mb-6">
                                    {items.map((item, index) => (
                                        <div key={item.id} className="flex gap-4">
                                            {/* Image du produit */}
                                            <div className="w-20 h-20 flex-shrink-0 bg-naaya-cream rounded-xl overflow-hidden relative">
                                                {/* ⚡ OPTIMISATION LCP: Ajout de 'priority' pour les premières images au-dessus de la ligne de flottaison */}
                                                <Image
                                                    src={item.image}
                                                    alt={item.name}
                                                    fill
                                                    className="object-cover"
                                                    sizes="80px"
                                                    priority={index < 2}
                                                />
                                            </div>
                                            {/* Détails */}
                                            <div className="flex flex-col justify-between flex-grow min-w-0">
                                                <div>
                                                    <h4 className="font-bold text-naaya-dark font-heading leading-tight text-sm line-clamp-2">
                                                        {item.name}
                                                    </h4>
                                                    {item.customization && (
                                                        <div className="inline-flex items-center gap-1.5 mt-1.5 text-xs text-naaya-terracotta font-medium bg-naaya-terracotta/10 px-2 py-0.5 rounded-md">
                                                            <Sparkles className="w-3 h-3 flex-shrink-0" />
                                                            <span>Personnalisée pour {item.customization.childName} ({item.customization.culture})</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex justify-between items-end mt-2">
                                                    <p className="text-sm text-text-muted">
                                                        Qté : {item.quantity}
                                                    </p>
                                                    <p className="font-bold text-naaya-dark font-body">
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
                                    <form 
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            if (promoCode.trim()) {
                                                setError("Les codes promotionnels sont pris en compte directement sur la page sécurisée Stripe.");
                                            }
                                        }}
                                        className="flex gap-2"
                                    >
                                        <label htmlFor="checkout-promo" className="sr-only">Code promo</label>
                                        <input
                                            id="checkout-promo"
                                            className="flex-grow rounded-xl border border-naaya-dark/10 bg-naaya-cream/30 text-sm focus:border-naaya-terracotta focus:ring-naaya-terracotta/30 focus:ring-2 px-4 py-2.5 text-naaya-dark outline-none transition-all"
                                            placeholder="Code promo"
                                            type="text"
                                            value={promoCode}
                                            onChange={(e) => setPromoCode(e.target.value)}
                                        />
                                        <button 
                                            type="submit"
                                            className="px-5 py-2.5 bg-naaya-dark text-naaya-cream text-sm font-semibold rounded-xl hover:bg-naaya-dark/90 transition-colors font-body cursor-pointer"
                                        >
                                            Appliquer
                                        </button>
                                    </form>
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
                                    <div className="flex justify-between text-sm items-center">
                                        <span className="text-text-muted">Livraison</span>
                                        {isDepositOnly ? (
                                            <span className="font-bold text-naaya-green">0,00 € aujourd&apos;hui</span>
                                        ) : isFreeShipping ? (
                                            <span className="font-bold text-naaya-green">Gratuit</span>
                                        ) : (
                                            <span className="font-medium text-naaya-dark">{formatPrice(shippingCost)}</span>
                                        )}
                                    </div>
                                    {isDepositOnly && (
                                        <div className="text-xs text-text-muted bg-naaya-cream/80 p-2.5 rounded-lg border border-naaya-dark/10 leading-relaxed">
                                            📦 <strong>Frais de livraison :</strong> reportés sur le lien de paiement du solde de 39,99 € avant expédition (4,90 € en France métropolitaine selon l&apos;art. 5 des CGV).
                                        </div>
                                    )}
                                    {isMixedCart && (
                                        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3.5 text-xs flex items-start gap-2.5 my-1">
                                            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-bold">Panier mixte non autorisé</p>
                                                <p className="mt-0.5 text-amber-800">
                                                    La réservation avec acompte (30 €) doit être commandée seule. Veuillez séparer vos articles pour continuer.
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                    {/* TVA */}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-text-muted">TVA</span>
                                        <span className="font-medium text-text-muted">Incluse</span>
                                    </div>

                                    {/* Total */}
                                    <div className="flex justify-between items-center mt-2 pt-4 border-t border-naaya-dark/10">
                                        <span className="font-bold text-lg text-naaya-dark font-body">Total</span>
                                        <span className="font-extrabold text-2xl text-naaya-terracotta font-body">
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

                                {/* ── Case CGV obligatoire (Art. L. 221-14 Code de la consommation) ── */}
                                <label className="flex items-start gap-3 mt-3 cursor-pointer group">
                                    <div className="relative flex-shrink-0 mt-0.5">
                                        <input
                                            type="checkbox"
                                            checked={acceptedTerms}
                                            onChange={(e) => {
                                                setAcceptedTerms(e.target.checked);
                                                if (e.target.checked && error?.includes("Conditions Générales")) {
                                                    setError(null);
                                                }
                                            }}
                                            className="sr-only peer"
                                        />
                                        <div className="w-5 h-5 rounded-md border-2 border-naaya-dark/20 peer-checked:border-naaya-terracotta peer-checked:bg-naaya-terracotta transition-all flex items-center justify-center group-hover:border-naaya-terracotta/50">
                                            {acceptedTerms && (
                                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-xs text-text-muted leading-relaxed group-hover:text-naaya-dark transition-colors">
                                        J&apos;ai lu et j&apos;accepte sans réserve les{' '}
                                        <Link href="/cgv/" target="_blank" className="font-semibold text-naaya-terracotta underline hover:text-naaya-terracotta/80">
                                            Conditions Générales de Vente
                                        </Link>{' '}
                                        (obligatoire).
                                    </span>
                                </label>

                                {/* ── Bouton principal (CTA) ── */}
                                <button
                                    onClick={handlePayment}
                                    disabled={isPending || !acceptedTerms || isMixedCart}
                                    className={`w-full mt-6 bg-naaya-terracotta text-white font-bold py-4 px-6 rounded-full shadow-lg shadow-naaya-terracotta/20 transition-all transform flex items-center justify-center gap-2 font-body tracking-wide text-base ${isPending || !acceptedTerms || isMixedCart
                                        ? 'opacity-60 cursor-not-allowed'
                                        : 'hover:bg-naaya-terracotta/90 active:scale-[0.98] hover:shadow-xl hover:-translate-y-0.5'
                                        }`}
                                >
                                    {isPending ? (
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
                                            <ArrowRight className="w-5 h-5" />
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
                                    <Lock className="w-3.5 h-3.5" />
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
                    <span className="text-xl font-bold text-naaya-dark font-body">
                        {formatPrice(orderTotal)}
                    </span>
                </div>
                <button
                    onClick={handlePayment}
                    disabled={isPending}
                    className={`w-full bg-naaya-terracotta text-white font-bold py-4 rounded-full text-base transition-all shadow-lg font-body tracking-wide flex items-center justify-center gap-2 ${isPending
                        ? 'opacity-70 cursor-not-allowed'
                        : 'hover:bg-naaya-terracotta/90'
                        }`}
                >
                    {isPending ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            <span>Traitement en cours...</span>
                        </>
                    ) : (
                        <>
                            <Lock className="w-3.5 h-3.5" />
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
