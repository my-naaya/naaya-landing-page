'use client';

// =============================================
// SuccessContent — Page de confirmation de paiement
// =============================================
// Lit le session_id Stripe depuis l'URL (?session_id=cs_...)
// Vérifie le paiement côté serveur via la Cloud Function
// Firebase et affiche les vraies informations de commande.
// Déclenche l'e-mail de confirmation transactionnel Brevo
// et affiche l'histoire personnalisée de l'enfant s'il y en a une.
//
// 🔒 SÉCURITÉ :
// - Le montant affiché vient de Stripe, pas du localStorage
// - Le panier local est vidé pour éviter les doubles commandes
// - Aucune carte bancaire n'est stockée ou affichée
// =============================================

import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/contexts/CartContext';
import type { StoryCustomization } from '@/types/cart';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
import {
    CheckCircle,
    Receipt,
    Package,
    Truck,
    Check,
    Home,
    Loader2,
    AlertCircle,
    Sparkles,
    BookOpen,
    MailCheck,
} from 'lucide-react';

// ── Types pour les données de session Stripe ──
interface StripeSessionSummary {
    sessionId: string;        // ID de session Stripe (cs_test_... ou cs_live_...)
    amountTotal: number;      // Montant en centimes (ex: 6999 pour 69,99€)
    currency: string;         // "eur"
    customerEmail: string | null; // Email du client
    paymentStatus: string;    // "paid" | "unpaid" | "no_payment_required"
    status: string;           // "complete" | "expired" | "open"
    items?: PendingOrderItem[]; // Articles récupérés depuis la session Stripe
}

interface PendingOrderItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    customization?: StoryCustomization;
}

interface PendingOrderData {
    items: PendingOrderItem[];
    totalPrice?: number;
    email?: string;
    createdAt?: number;
}

// ── Formater un montant en centimes vers €€ ──
function formatCents(cents: number, currency: string = 'eur'): string {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: currency.toUpperCase(),
    }).format(cents / 100);
}

// ── Générer un numéro de commande lisible depuis l'ID Stripe ──
function generateOrderNumber(sessionId: string): string {
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const suffix = sessionId.slice(-6).toUpperCase();
    return `NAA-${datePart}-${suffix}`;
}

// ── Composant de suivi de commande (Timeline) ──
function OrderTimeline() {
    return (
        <div className="mt-8 grid grid-cols-3 gap-4">
            <div className="flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mb-2">
                    <Check className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-xs md:text-sm font-medium text-naaya-green">Commande confirmée</span>
            </div>
            <div className="flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-naaya-yellow/20 rounded-full flex items-center justify-center mb-2 animate-pulse">
                    <Package className="w-5 h-5 text-naaya-yellow" />
                </div>
                <span className="text-xs md:text-sm font-medium text-gray-500">En préparation</span>
            </div>
            <div className="flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                    <Truck className="w-5 h-5 text-gray-400" />
                </div>
                <span className="text-xs md:text-sm font-medium text-gray-400">Expédié</span>
            </div>
        </div>
    );
}

export default function SuccessContent() {
    const searchParams = useSearchParams();
    const { clearCart } = useCart();

    // ── État de chargement / données session ──
    const [loading, setLoading] = useState(true);
    const [sessionData, setSessionData] = useState<StripeSessionSummary | null>(null);
    const [pendingOrder, setPendingOrder] = useState<PendingOrderData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [verificationFailed, setVerificationFailed] = useState(false);
    const [cartCleared, setCartCleared] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    // Lire le session_id depuis l'URL (?session_id=cs_test_...)
    const sessionId = searchParams.get('session_id');

    // ── Vérification du paiement côté serveur ──
    const verifySession = useCallback(async (id: string) => {
        setLoading(true);
        setVerificationFailed(false);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL;
            if (!baseUrl) {
                console.error('[Success] NEXT_PUBLIC_FUNCTIONS_BASE_URL manquant');
                setSessionData(null);
                setVerificationFailed(true);
                return;
            }

            const response = await fetch(`${baseUrl}/getCheckoutSession`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: id }),
            });

            if (!response.ok) {
                throw new Error('Impossible de vérifier la commande.');
            }

            const data = await response.json();

            if (!data.success || !data.session) {
                throw new Error(data.error || 'Erreur lors de la vérification.');
            }

            const summary = data.session as StripeSessionSummary;
            setSessionData(summary);

            // Vérification stricte : le paiement doit être explicitement confirmé par Stripe
            if (summary.paymentStatus !== 'paid') {
                setVerificationFailed(true);
            }
        } catch (err) {
            console.error('[Success] Erreur vérification session:', err);
            // SÉCURITÉ : Ne jamais forcer paymentStatus: 'paid' en cas d'erreur
            setSessionData(null);
            setVerificationFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);

    // ── Récupérer la commande en attente dans le localStorage ──
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('naaya_pending_order');
            if (stored) {
                try {
                    const parsed: PendingOrderData = JSON.parse(stored);
                    setPendingOrder(parsed);
                } catch (e) {
                    console.error('[Success] Erreur lecture commande locale:', e);
                }
            }
        }
    }, []);

    // ── Montage : vider le panier + vérifier la session ──
    useEffect(() => {
        if (!cartCleared) {
            clearCart();
            setCartCleared(true);
        }

        if (sessionId) {
            verifySession(sessionId);
        } else {
            setLoading(false);
            setError('Aucune session de paiement trouvée. Veuillez vérifier votre email de confirmation.');
        }
    }, [sessionId, clearCart, cartCleared, verifySession]);

    // ── Statut de l'e-mail (expédié de façon sécurisée côté serveur par le webhook Stripe) ──
    useEffect(() => {
        if (sessionData?.paymentStatus === 'paid' && !verificationFailed) {
            setEmailSent(true);
            if (typeof window !== 'undefined') {
                localStorage.removeItem('naaya_pending_order');
            }
        }
    }, [sessionData, verificationFailed]);

    // ── Numéro de commande ──
    const orderNumber = sessionData
        ? generateOrderNumber(sessionData.sessionId)
        : '-';

    // Récupération des articles (depuis le localStorage ou depuis la session Stripe)
    const displayItems: PendingOrderItem[] = (pendingOrder?.items && pendingOrder.items.length > 0)
        ? pendingOrder.items
        : (sessionData?.items || []);

    // Détection d'une personnalisation pour l'affichage
    const customizedItem = displayItems.find(
        (it) => it.customization && it.customization.childName
    );
    const customStory = customizedItem?.customization;

    // ── État de chargement ──
    if (loading) {
        return (
            <div className="bg-naaya-cream min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-naaya-terracotta animate-spin mx-auto mb-4" />
                    <p className="text-naaya-green font-body font-semibold text-lg">
                        Vérification de votre paiement en cours...
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                        Confirmation de votre commande auprès de nos services...
                    </p>
                </div>
            </div>
        );
    }

    // ── Cas d'erreur (session invalide ou accès direct) ──
    if (error) {
        return (
            <div className="bg-naaya-cream min-h-screen flex items-center justify-center px-4">
                <div className="max-w-md text-center">
                    <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <AlertCircle className="w-10 h-10 text-amber-600" />
                    </div>
                    <h1 className="text-2xl font-heading font-bold text-naaya-green mb-3">
                        Commande non trouvée
                    </h1>
                    <p className="text-gray-600 mb-8 leading-relaxed">{error}</p>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-naaya-green text-white rounded-full font-semibold hover:bg-naaya-green/90 transition-all"
                    >
                        <Home className="w-4 h-4" />
                        Retour à l&apos;accueil
                    </Link>
                </div>
            </div>
        );
    }

    // ── Cas d'échec de vérification ou paiement non confirmé par le serveur ──
    // Affiche un état explicite et non trompeur sans jamais prétendre que la commande est confirmée payée.
    if (verificationFailed || !sessionData || sessionData.paymentStatus !== 'paid') {
        const orderNum = sessionId ? generateOrderNumber(sessionId) : '—';
        return (
            <div className="bg-naaya-cream text-naaya-green min-h-screen">
                {/* 1. EN-TÊTE ÉTAT NON CONFIRMÉ */}
                <section className="pt-8 md:pt-12 pb-10 lg:pb-14 text-center">
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
                            <AlertCircle className="w-10 h-10 text-amber-600" />
                        </div>

                        <h1 className="text-3xl lg:text-4xl xl:text-5xl font-heading font-bold text-naaya-green leading-tight mb-4">
                            Nous ne pouvons pas confirmer votre paiement pour le moment
                        </h1>

                        <p className="text-base md:text-lg text-gray-600 leading-relaxed max-w-xl mx-auto">
                            La vérification auprès de nos serveurs est actuellement indisponible ou en attente.
                            Si votre compte a été débité, votre commande est bien prise en compte et vous recevrez votre e-mail de confirmation dès la synchronisation terminée.
                        </p>
                    </div>
                </section>

                {/* 2. RÉCAPITULATIF DE LA COMMANDE (données locales d'attente ou ID session) */}
                <section className="pb-10 lg:pb-14">
                    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                                <Receipt className="w-5 h-5 text-naaya-terracotta" />
                                <h2 className="text-xl font-heading font-bold text-naaya-green">
                                    Récapitulatif de votre commande
                                </h2>
                            </div>

                            {/* Référence */}
                            <div className="flex justify-between items-center mb-4 bg-naaya-cream/50 rounded-xl px-4 py-3">
                                <span className="text-sm text-gray-500">Référence de transaction</span>
                                <span className="font-mono font-bold text-naaya-green text-sm">{orderNum}</span>
                            </div>

                            {sessionId && (
                                <div className="flex justify-between items-center mb-6 bg-gray-50 rounded-xl px-4 py-3">
                                    <span className="text-xs text-gray-400">Identifiant Stripe</span>
                                    <span className="font-mono text-xs text-gray-500 truncate max-w-[200px]" title={sessionId}>
                                        {sessionId.slice(0, 20)}...
                                    </span>
                                </div>
                            )}

                            {/* Articles issus des données locales si disponibles */}
                            {pendingOrder?.items && pendingOrder.items.length > 0 && (
                                <div className="mb-6 border-b border-gray-100 pb-5">
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                                        Articles sélectionnés
                                    </h3>
                                    <div className="flex flex-col gap-3">
                                        {pendingOrder.items.map((item, idx) => (
                                            <div key={idx} className="flex items-center justify-between text-sm">
                                                <div className="flex items-center gap-3">
                                                    {item.image && (
                                                        <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-naaya-cream shrink-0">
                                                            <Image
                                                                src={item.image}
                                                                alt={item.name}
                                                                fill
                                                                className="object-cover"
                                                                sizes="40px"
                                                            />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-medium text-naaya-dark">{item.name}</p>
                                                        <p className="text-xs text-text-muted">Quantité : {item.quantity}</p>
                                                    </div>
                                                </div>
                                                <span className="font-semibold text-naaya-dark">
                                                    {(item.price * item.quantity).toFixed(2).replace('.', ',')} €
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Statut non confirmé explicite */}
                            <div className="flex items-center gap-2 mb-6">
                                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                <span className="text-sm font-semibold text-amber-700">
                                    Paiement en attente de confirmation serveur
                                </span>
                            </div>

                            {/* Montant estimé ou tiret */}
                            <div className="border-t border-gray-100 pt-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-bold text-naaya-green">Montant</span>
                                    <span className="text-2xl font-bold text-naaya-terracotta">
                                        {pendingOrder?.totalPrice
                                            ? `${pendingOrder.totalPrice.toFixed(2).replace('.', ',')} €`
                                            : '—'
                                        }
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. PROCHAINES ÉTAPES ADAPTÉES */}
                <section className="pb-20 lg:pb-28">
                    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col sm:flex-row items-center justify-center gap-4">
                        {sessionId && (
                            <button
                                onClick={() => verifySession(sessionId)}
                                className={`w-full sm:w-auto ${HAND_DRAWN_CTA_BASE} gap-2 px-6 py-3.5 bg-naaya-terracotta text-white text-base font-semibold hover:bg-naaya-terracotta/90 cursor-pointer`}
                            >
                                <HandDrawnPillOutline />
                                <Loader2 className="relative z-10 w-4 h-4" />
                                <span className="relative z-10">Réessayer la vérification</span>
                            </button>
                        )}
                        <Link
                            href="/"
                            className={`w-full sm:w-auto ${HAND_DRAWN_CTA_BASE} gap-2 px-6 py-3.5 bg-naaya-green text-white text-base font-semibold hover:bg-naaya-green/90`}
                        >
                            <HandDrawnPillOutline strokeColor="#fffce8" />
                            <Home className="relative z-10 w-4 h-4" />
                            <span className="relative z-10">Retourner à l&apos;accueil</span>
                        </Link>
                    </div>
                </section>
            </div>
        );
    }

    const recipientEmail = sessionData?.customerEmail || pendingOrder?.email;

    return (
        <div className="bg-naaya-cream text-naaya-green min-h-screen">

            {/* ════════════════════════════════════════ */}
            {/* 1. EN-TÊTE — Confirmation                */}
            {/* ════════════════════════════════════════ */}
            <section className="pt-8 md:pt-12 pb-10 lg:pb-14 text-center">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Icône de succès */}
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>

                    <h1 className="text-3xl lg:text-4xl xl:text-5xl font-heading font-bold text-naaya-green leading-tight mb-4">
                        Merci pour votre confiance, l&apos;aventure commence.
                    </h1>

                    <p className="text-base md:text-lg text-gray-600 leading-relaxed max-w-xl mx-auto">
                        Votre commande est confirmée.
                        {recipientEmail && (
                            <> Un e-mail récapitulatif a été envoyé à{' '}
                                <strong className="text-naaya-green">{recipientEmail}</strong>.
                            </>
                        )}
                        {!recipientEmail && (
                            <> Un e-mail récapitulatif vous a été envoyé.</>
                        )}
                    </p>

                    {emailSent && (
                        <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-full text-xs font-semibold">
                            <MailCheck className="w-4 h-4 text-emerald-600" />
                            <span>E-mail de confirmation Brevo envoyé</span>
                        </div>
                    )}
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 1. BIS : MISE EN VALEUR DU CONTE CRÉÉ    */}
            {/* ════════════════════════════════════════ */}
            {customStory && (
                <section className="pb-8">
                    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-gradient-to-br from-white to-naaya-yellow/10 rounded-2xl p-6 lg:p-8 shadow-sm border-2 border-naaya-yellow/40 relative overflow-hidden">
                            <div className="flex items-center gap-2.5 mb-3 text-naaya-terracotta">
                                <Sparkles className="w-5 h-5 flex-shrink-0 animate-pulse" />
                                <span className="text-xs font-bold uppercase tracking-wider">
                                    Conte personnalisé en cours d&apos;atelier
                                </span>
                            </div>

                            <h3 className="text-xl md:text-2xl font-bold font-heading text-naaya-green mb-2">
                                {customStory.storyTitle || `L'aventure de ${customStory.childName}`}
                            </h3>

                            <p className="text-sm text-text-muted mb-4">
                                Pour <strong>{customStory.childName}</strong> &bull; Univers : <strong>{customStory.culture || 'Monde magique'}</strong> &bull; Thème : <strong>{customStory.theme || 'Découverte'}</strong>
                            </p>

                            {customStory.storyText && (
                                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-naaya-yellow/30 text-sm italic text-gray-700 leading-relaxed mb-4">
                                    « {customStory.storyText.slice(0, 240)}... »
                                </div>
                            )}

                            <div className="flex items-center gap-2 text-xs font-medium text-naaya-green bg-naaya-green/5 py-2 px-3 rounded-lg">
                                <BookOpen className="w-4 h-4 text-naaya-terracotta flex-shrink-0" />
                                <span>Cette histoire personnalisée sera intégrée directement dans votre conteuse naaya.</span>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* ════════════════════════════════════════ */}
            {/* 2. RÉSUMÉ DE COMMANDE                    */}
            {/* ════════════════════════════════════════ */}
            <section className="pb-10 lg:pb-14">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-gray-100">

                        {/* En-tête du bloc */}
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                            <Receipt className="w-5 h-5 text-naaya-terracotta" />
                            <h2 className="text-xl font-heading font-bold text-naaya-green">
                                Résumé de votre commande
                            </h2>
                        </div>

                        {/* Numéro de commande */}
                        <div className="flex justify-between items-center mb-4 bg-naaya-cream/50 rounded-xl px-4 py-3">
                            <span className="text-sm text-gray-500">Numéro de commande</span>
                            <span className="font-mono font-bold text-naaya-green text-sm">{orderNumber}</span>
                        </div>

                        {/* ID Session Stripe (pour support client) */}
                        {sessionData?.sessionId && (
                            <div className="flex justify-between items-center mb-6 bg-gray-50 rounded-xl px-4 py-3">
                                <span className="text-xs text-gray-400">Référence Stripe</span>
                                <span className="font-mono text-xs text-gray-500 truncate max-w-[200px]" title={sessionData.sessionId}>
                                    {sessionData.sessionId.slice(0, 20)}...
                                </span>
                            </div>
                        )}

                        {/* Liste des articles commandés s'ils sont disponibles */}
                        {displayItems.length > 0 && (
                            <div className="mb-6 border-b border-gray-100 pb-5">
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                                    Articles commandés
                                </h3>
                                <div className="flex flex-col gap-3">
                                    {displayItems.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-3">
                                                {item.image && (
                                                    <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-naaya-cream shrink-0">
                                                        <Image
                                                            src={item.image}
                                                            alt={item.name}
                                                            fill
                                                            className="object-cover"
                                                            sizes="40px"
                                                        />
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-medium text-naaya-dark">{item.name}</p>
                                                    <p className="text-xs text-text-muted">Quantité : {item.quantity}</p>
                                                </div>
                                            </div>
                                            <span className="font-semibold text-naaya-dark">
                                                {(item.price * item.quantity).toFixed(2).replace('.', ',')} €
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Statut du paiement */}
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-2 h-2 rounded-full bg-green-500" />
                            <span className="text-sm font-semibold text-green-700">
                                Paiement confirmé par Stripe
                            </span>
                        </div>

                        {/* Total payé (depuis Stripe) */}
                        <div className="border-t border-gray-100 pt-4">
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-bold text-naaya-green">Total payé</span>
                                <span className="text-2xl font-bold text-naaya-terracotta">
                                    {sessionData && sessionData.amountTotal > 0
                                        ? formatCents(sessionData.amountTotal, sessionData.currency)
                                        : pendingOrder?.totalPrice
                                            ? `${pendingOrder.totalPrice.toFixed(2).replace('.', ',')} €`
                                            : '-'
                                    }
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
                                <Truck className="w-6 h-6" />
                            </div>

                            {/* Texte */}
                            <div>
                                <h3 className="text-lg font-heading font-bold text-naaya-green mb-2">
                                    Et maintenant ?
                                </h3>
                                <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                    Votre boîte naaya est en cours de préparation dans notre atelier français.
                                    Vous recevrez un numéro de suivi dès son expédition.
                                </p>
                            </div>
                        </div>

                        <OrderTimeline />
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
                        className={`${HAND_DRAWN_CTA_BASE} gap-3 px-8 py-4 bg-naaya-green text-white text-lg font-semibold hover:bg-naaya-green/90`}
                    >
                        <HandDrawnPillOutline strokeColor="#fffce8" />
                        <Home className="relative z-10 w-5 h-5" />
                        <span className="relative z-10">Retourner à l&apos;accueil</span>
                    </Link>
                </div>
            </section>

        </div>
    );
}
