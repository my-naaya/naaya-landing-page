"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
import { 
    Sparkles, 
    Check, 
    ShieldCheck, 
    Lock, 
    Wrench, 
    ArrowRight, 
    FileText,
    CreditCard,
    Calendar
} from 'lucide-react';
import { toast } from 'sonner';

interface ReservationSectionProps {
    id?: string;
}

export default function ReservationSection({ id = "reservation" }: ReservationSectionProps) {
    const router = useRouter();
    const { addItem } = useCart();
    const [loadingOption, setLoadingOption] = useState<'integral' | 'deposit' | null>(null);

    // Image officielle de la boîte pour le panier
    const boxImage = 'https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54';

    // Option A : Paiement comptant intégral (69,99 €)
    // Connecté au produit officiel certifié en base Firestore ('boite-histoire-naaya')
    // Conservé en réserve pour réactivation dès avril 2027 :
    /*
    const handleReserveIntegral = () => {
        setLoadingOption('integral');
        try {
            addItem({
                id: 'boite-histoire-naaya',
                name: 'La boîte à histoires naaya (Paiement intégral)',
                price: 69.99,
                image: boxImage,
                quantity: 1,
            });
            toast.success("Votre naaya a été ajoutée. Redirection vers le paiement...");
            router.push('/checkout');
        } catch (error) {
            console.error("Erreur lors de l'ajout au panier :", error);
            setLoadingOption(null);
        }
    };
    */

    // Option B : Réservation avec acompte (30 € puis 39,99 €)
    // Conforme à l'article 5 des CGV et au document de cadrage
    const handleReserveDeposit = () => {
        setLoadingOption('deposit');
        try {
            addItem({
                id: 'acompte-boite-naaya',
                name: 'Acompte réservation - La boîte à histoires naaya (30 €)',
                price: 30.00,
                image: boxImage,
                quantity: 1,
            });
            toast.success("Acompte de réservation ajouté. Redirection vers le paiement...");
            router.push('/checkout');
        } catch (error) {
            console.error("Erreur lors de l'ajout au panier :", error);
            setLoadingOption(null);
        }
    };

    return (
        <section 
            id={id} 
            className="scroll-mt-20 md:scroll-mt-24 py-16 md:py-24 bg-naaya-green text-naaya-cream px-4 md:px-6 relative overflow-hidden"
            aria-labelledby="reservation-heading"
        >
            {/* Halos décoratifs subtils en arrière-plan */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-naaya-terracotta/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-naaya-yellow/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-5xl mx-auto relative z-10">
                {/* ── En-tête Acte 5 : Réservation ── */}
                <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-naaya-terracotta/20 border border-naaya-terracotta/40 text-naaya-cream text-xs md:text-sm font-bold uppercase tracking-wider mb-4 font-heading backdrop-blur-sm">
                        <Sparkles className="w-4 h-4 text-naaya-yellow" />
                        <span>Acte 5 · Réservation Officielle</span>
                    </div>

                    <h2 
                        id="reservation-heading"
                        className="text-[clamp(1.75rem,4.5vw,2.75rem)] font-extrabold text-naaya-cream mb-4 font-heading leading-tight"
                    >
                        Réservez votre <span className="text-naaya-terracotta">naaya</span> dès aujourd&apos;hui
                    </h2>

                    <p className="text-base sm:text-lg md:text-xl text-naaya-cream/80 leading-relaxed font-light sm:font-normal">
                        Sécurisez votre boîte à histoires sans écran et sans ondes. Choisissez le parcours qui vous correspond : avec acompte en toute sérénité ou comptant en un seul règlement.
                    </p>
                </div>

                {/* ── Grille des 2 options de réservation ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-stretch mb-12">
                    
                    {/* ═══════════════════════════════════════════════ */}
                    {/* CARTE 1 : OPTION B - ACOMPTE (RECOMMANDÉE)     */}
                    {/* ═══════════════════════════════════════════════ */}
                    <div className="relative bg-white/10 backdrop-blur-md rounded-3xl p-6 sm:p-8 border-2 border-naaya-terracotta shadow-[0_12px_36px_-10px_rgba(233,102,82,0.35)] flex flex-col justify-between transition-all hover:bg-white/[0.12]">
                        {/* Badge Recommandé */}
                        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-naaya-terracotta text-white text-xs font-bold font-heading uppercase tracking-wider shadow-sm flex items-center gap-1.5 whitespace-nowrap">
                            <Sparkles className="w-3.5 h-3.5 text-naaya-yellow" />
                            <span>Parcours Recommandé</span>
                        </div>

                        <div>
                            <div className="mb-4 pt-1">
                                <h3 className="text-xl sm:text-2xl font-bold text-white font-heading">
                                    Réservation avec acompte
                                </h3>
                                <p className="text-sm text-naaya-cream/70 mt-1 font-light">
                                    La formule souple pour engager la fabrication sans tout avancer.
                                </p>
                            </div>

                            {/* Tarifs détaillés */}
                            <div className="bg-black/20 rounded-2xl p-4 sm:p-5 mb-6 border border-white/10">
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="text-3xl sm:text-4xl font-extrabold text-naaya-cream font-heading">
                                        30,00 €
                                    </span>
                                    <span className="text-xs sm:text-sm text-naaya-cream/70 font-light">
                                        payés aujourd&apos;hui
                                    </span>
                                </div>
                                <div className="text-sm text-naaya-coral-300 font-bold flex items-center gap-1.5">
                                    <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                                    <span>puis 39,99 € avant expédition</span>
                                </div>
                                <div className="mt-2 pt-2 border-t border-white/10 text-xs text-naaya-cream/60 flex justify-between items-center">
                                    <span className="font-light">Total de la boîte :</span>
                                    <span className="font-bold text-naaya-cream">69,99 € TTC</span>
                                </div>
                            </div>

                            {/* Liste des engagements et étapes */}
                            <ul className="space-y-3 sm:space-y-3.5 text-sm sm:text-base text-naaya-cream/90 mb-8 font-light sm:font-normal">
                                <li className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-naaya-terracotta/20 text-naaya-terracotta flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                    <span>
                                        <strong>30 € d&apos;acompte ferme :</strong> réservation prioritaire de votre boîte dans la file de production.
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-naaya-terracotta/20 text-naaya-terracotta flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                    <span>
                                        <strong>Solde de 39,99 € manuel :</strong> payé par lien sécurisé reçu par e-mail lorsque la production est confirmée.
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-naaya-terracotta/20 text-naaya-terracotta flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                    <span>
                                        <strong>0 prélèvement automatique :</strong> vous gardez le contrôle total, aucun débit imprévu.
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-naaya-terracotta/20 text-naaya-terracotta flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                    <span>
                                        <strong>Conteuse naaya complète :</strong> sans écran, sans onde, 10 histoires pré-chargées incluses.
                                    </span>
                                </li>
                            </ul>
                        </div>

                        {/* Bouton d'action Option Acompte */}
                        <div>
                            <button
                                type="button"
                                onClick={handleReserveDeposit}
                                disabled={loadingOption !== null}
                                className={`w-full py-4 px-6 ${HAND_DRAWN_CTA_BASE} bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white font-bold text-base sm:text-lg font-heading gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed`}
                                aria-label="Réserver ma naaya avec 30 € d'acompte aujourd'hui"
                            >
                                <HandDrawnPillOutline strokeColor="#fffce8" />
                                <CreditCard className="relative z-10 w-5 h-5 text-naaya-yellow" />
                                <span className="relative z-10">{loadingOption === 'deposit' ? 'Préparation...' : 'Réserver pour 30 €'}</span>
                            </button>
                            <p className="text-center text-xs text-naaya-cream/60 mt-2.5">
                                Solde de 39,99 € appelé ultérieurement · Délai 30 jours (CGV art. 5)
                            </p>
                        </div>
                    </div>

                    {/* ═══════════════════════════════════════════════ */}
                    {/* CARTE 2 : OPTION A - PAIEMENT INTÉGRAL         */}
                    {/* (Grisée : disponible à partir d'avril 2027)   */}
                    {/* ═══════════════════════════════════════════════ */}
                    <div className="relative bg-white/[0.03] backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col justify-between opacity-60 grayscale-[20%] transition-all select-none">
                        <div>
                            <div className="mb-4 pt-1">
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                    <span className="inline-block px-3 py-0.5 rounded-full bg-white/10 text-naaya-cream/60 text-xs font-bold font-heading uppercase tracking-wider">
                                        Paiement Comptant
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-naaya-yellow-400/20 text-naaya-yellow-300 border border-naaya-yellow-400/30 text-xs font-semibold">
                                        <Calendar className="w-3.5 h-3.5 text-naaya-yellow-400" />
                                        Disponible en avril 2027
                                    </span>
                                </div>
                                <h3 className="text-xl sm:text-2xl font-bold text-white/80 font-heading">
                                    Paiement intégral
                                </h3>
                                <p className="text-sm text-naaya-cream/60 mt-1 font-light">
                                    Ce mode de paiement ne sera possible qu&apos;à partir d&apos;avril 2027.
                                </p>
                            </div>

                            {/* Tarifs détaillés (grisés) */}
                            <div className="bg-black/20 rounded-2xl p-4 sm:p-5 mb-6 border border-white/10">
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="text-3xl sm:text-4xl font-extrabold text-naaya-cream/50 font-heading">
                                        69,99 €
                                    </span>
                                    <span className="text-xs sm:text-sm text-naaya-cream/50 font-light">
                                        tarif intégral
                                    </span>
                                </div>
                                <div className="text-sm text-naaya-yellow-200/90 font-medium flex items-center gap-1.5 mt-2">
                                    <Calendar className="w-3.5 h-3.5 flex-shrink-0 text-naaya-yellow-400" />
                                    <span>Ouverture des commandes en avril 2027</span>
                                </div>
                                <div className="mt-2 pt-2 border-t border-white/10 text-xs text-naaya-cream/50 flex justify-between items-center">
                                    <span className="font-light">Total de la boîte :</span>
                                    <span className="font-bold text-naaya-cream/60">69,99 € TTC</span>
                                </div>
                            </div>

                            {/* Liste des engagements et avantages */}
                            <ul className="space-y-3 sm:space-y-3.5 text-sm sm:text-base text-naaya-cream/70 mb-8 font-light sm:font-normal">
                                <li className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-white/10 text-naaya-cream/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                    <span>
                                        <strong>Règlement unique :</strong> votre commande confirmée en un seul passage en caisse.
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-white/10 text-naaya-cream/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                    <span>
                                        <strong>Zéro e-mail de solde :</strong> aucun lien supplémentaire à valider avant la livraison.
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-white/10 text-naaya-cream/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                    <span>
                                        <strong>Expédition directe :</strong> votre boîte part dès sa sortie d&apos;atelier selon l&apos;échéancier indicatif.
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-5 h-5 rounded-full bg-white/10 text-naaya-cream/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                    <span>
                                        <strong>Conteuse naaya complète :</strong> sans écran, sans onde, 10 histoires pré-chargées incluses.
                                    </span>
                                </li>
                            </ul>
                        </div>

                        {/* Bouton d'action Option Intégrale désactivé */}
                        <div>
                            <button
                                type="button"
                                disabled
                                className="w-full py-4 px-6 rounded-full bg-white/10 text-naaya-cream/40 font-bold text-base sm:text-lg border border-white/10 font-heading flex items-center justify-center gap-2 cursor-not-allowed select-none shadow-none"
                                aria-disabled="true"
                                aria-label="Mode indisponible · Paiement comptant possible à partir d'avril 2027"
                            >
                                <Calendar className="w-4 h-4 text-naaya-cream/40" />
                                <span>Disponible à partir d&apos;avril 2027</span>
                            </button>
                            <p className="text-center text-xs text-naaya-cream/50 mt-2.5">
                                Ce mode de paiement ne sera possible qu&apos;à partir d&apos;avril 2027. Privilégiez la réservation avec acompte (30 €).
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Bandeau de réassurance & conformité légale ── */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
                        <div className="flex items-center gap-2.5">
                            <Lock className="w-5 h-5 text-naaya-terracotta flex-shrink-0" />
                            <span className="text-naaya-cream/90">Paiement sécurisé Stripe (CB, Apple Pay)</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <ShieldCheck className="w-5 h-5 text-naaya-yellow flex-shrink-0" />
                            <span className="text-naaya-cream/90">Sans prélèvement automatique</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <Wrench className="w-5 h-5 text-naaya-emerald-200 flex-shrink-0" />
                            <span className="text-naaya-cream/90">100% réparable · Garantie 2 ans</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <FileText className="w-5 h-5 text-naaya-cream/70 flex-shrink-0" />
                            <Link 
                                href="/cgv#article-5" 
                                className="text-naaya-cream/90 underline hover:text-white transition-colors"
                            >
                                Détails article 5 des CGV
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
