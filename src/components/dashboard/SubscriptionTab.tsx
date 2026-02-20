"use client";

import React, { useState } from 'react';
import Link from 'next/link';

// --- Interfaces for Data Binding ---
interface Subscription {
    id: string;
    planName: string;      // e.g., 'Plan Familial', 'Plan Découverte'
    price: number;         // e.g., 9.99
    currency: string;      // e.g., '€'
    interval: 'month' | 'year';
    status: 'active' | 'canceled' | 'past_due' | 'trialing';
    startDate: Date;
    currentPeriodEnd: Date;
}

interface User {
    uid: string;
    email: string | null;
    subscription?: Subscription | null; // Null if no active subscription
}

interface SubscriptionTabProps {
    userData: User; // User data passed as props
}

export default function SubscriptionTab({ userData }: SubscriptionTabProps) {
    // Local state to simulate dynamic updates (in a real app, this might come from a context or API refetch)
    const [user, setUser] = useState<User>(userData);
    const [isLoading, setIsLoading] = useState(false);

    // --- Format Helper ---
    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }).format(date);
    };

    // --- Date Calculation Helper ---
    const calculateEndDate = (start: Date) => {
        const end = new Date(start);
        end.setFullYear(end.getFullYear() + 1);
        return end;
    };

    // --- Simulation Logic ---
    const handleSubscribeSimulation = () => {
        setIsLoading(true);
        // Simulate Stripe API call latency
        setTimeout(() => {
            const newSubscription: Subscription = {
                id: 'sub_new_123', // Changed from 'sub_simulated_123'
                planName: 'Plan conteur illimité',
                price: 14.99,
                currency: '€',
                interval: 'month' as const,
                status: 'active' as const,
                startDate: new Date(), // Added startDate
                currentPeriodEnd: new Date(new Date().setMonth(new Date().getMonth() + 1))
            };
            setUser(prev => ({ ...prev, subscription: newSubscription }));
            setIsLoading(false);
        }, 1500);
    };

    const handleCancelSimulation = () => {
        if (!confirm("Êtes-vous sûr de vouloir annuler votre abonnement ?")) return;
        setIsLoading(true);
        setTimeout(() => {
            setUser(prev => ({ ...prev, subscription: null })); // Simulating cancellation
            setIsLoading(false);
        }, 1000);
    };


    // --- Render Logic ---
    const hasActiveSubscription = user.subscription && user.subscription.status === 'active';

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
            <div className="p-6 md:p-8">
                <div className="flex flex-col items-start md:items-center justify-center gap-3 mb-6 text-left md:text-center w-full">
                    <div className="flex flex-col items-start md:items-center gap-2">
                        <span className="material-symbols-outlined text-4xl text-primary">credit_card</span>
                        <h2 className="text-2xl font-bold font-quicksand text-[#1a281f]">votre abonnement naaya</h2>
                    </div>
                    {hasActiveSubscription && (
                        <span className="inline-flex items-center justify-center gap-1.5 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium border border-green-200 mt-2">
                            <span className="w-2 h-2 rounded-full bg-green-600"></span>
                            abonnement actif
                        </span>
                    )}
                </div>

                {isLoading ? (
                    // Loading State
                    <div className="flex flex-col items-center justify-center py-12 animate-pulse">
                        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-naaya-dark/60 font-medium">Communication avec Stripe...</p>
                    </div>
                ) : hasActiveSubscription && user.subscription ? (
                    // State: Active Subscription
                    <div className="animate-fade-in">
                        <div className="bg-primary/5 rounded-xl p-6 border border-primary/10 mb-6 flex flex-col items-start md:items-center text-left md:text-center w-full">
                            <div className="mb-4">
                                <h3 className="text-xl font-bold text-[#1a281f] font-quicksand">{user.subscription.planName}</h3>
                                <div className="flex items-baseline justify-center gap-1 mt-1">
                                    <span className="text-3xl font-bold text-primary">{user.subscription.price}{user.subscription.currency}</span>
                                    <span className="text-[#1a281f]/60 font-medium">/ {user.subscription.interval === 'month' ? 'mois' : 'an'}</span>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row justify-start md:justify-center gap-3 mt-4 w-full">
                                <div className="flex items-center justify-center gap-2 text-sm text-[#1a281f]/70 bg-white/50 p-3 rounded-lg border border-black/5">
                                    <span className="material-symbols-outlined text-[20px]">event_repeat</span>
                                    <span>prochain prélèvement : <strong>{formatDate(user.subscription.currentPeriodEnd)}</strong></span>
                                </div>
                                <div className="flex items-center justify-center gap-2 text-sm text-[#1a281f] font-medium bg-[#1a281f]/5 p-3 rounded-lg border border-[#1a281f]/10">
                                    <span className="material-symbols-outlined text-[20px]">calendar_today</span>
                                    <span>fin de l'engagement : <strong>{formatDate(calculateEndDate(user.subscription.startDate))}</strong></span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-start md:items-center justify-center gap-4 mt-6 w-full">
                            <Link
                                href="/contact"
                                className="border border-[#1a281f] text-[#1a281f] hover:bg-black/5 font-medium px-6 py-2 rounded-full transition-colors text-sm flex items-center justify-center gap-2 w-full sm:w-auto text-center"
                            >
                                modifier mon abonnement
                            </Link>
                            <button
                                onClick={handleCancelSimulation}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 font-medium px-4 py-2 rounded-lg transition-colors text-sm flex items-center gap-2 w-full sm:w-auto justify-center"
                            >
                                résilier l'abonnement
                            </button>
                        </div>
                    </div>
                ) : (
                    // State: No Subscription (Fallback)
                    <div className="animate-fade-in text-center py-8">
                        <div className="size-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="material-symbols-outlined text-gray-400 text-3xl">sentiment_satisfied</span>
                        </div>
                        <h3 className="text-xl font-bold text-naaya-dark mb-2 font-quicksand">Aucun abonnement actif</h3>
                        <p className="text-naaya-dark/60 max-w-md mx-auto mb-8">
                            Débloquez la magie des contes illimités et accédez à toutes les histoires premium.
                        </p>

                        <div className="bg-gradient-to-br from-primary/10 to-transparent p-6 rounded-xl border border-primary/20 max-w-sm mx-auto mb-8 relative overflow-hidden group">
                            {/* Decorative blob */}
                            <div className="absolute -top-10 -right-10 size-24 bg-primary/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>

                            <h4 className="font-bold text-lg text-naaya-dark mb-1">Plan conteur illimité</h4>
                            <div className="flex items-baseline justify-center gap-1 mb-4">
                                <span className="text-3xl font-bold text-primary">14.99€</span>
                                <span className="text-sm text-naaya-dark/60">/ mois</span>
                            </div>
                            <ul className="text-left space-y-2 mb-6 text-sm text-naaya-dark/80 px-4">
                                <li className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
                                    Histoires illimitées
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
                                    Accès hors ligne
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
                                    Support prioritaire
                                </li>
                            </ul>
                        </div>

                        <button
                            onClick={handleSubscribeSimulation}
                            className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-primary/30 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2 mx-auto"
                        >
                            <span className="material-symbols-outlined">star</span>
                            <span>S'abonner maintenant</span>
                        </button>
                        <p className="text-xs text-naaya-dark/40 mt-4">Simulation de paiement sécurisé via Stripe</p>
                    </div>
                )}
            </div>
        </div>
    );
}
