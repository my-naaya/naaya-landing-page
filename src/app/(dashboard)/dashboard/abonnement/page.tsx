"use client";

import React, { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import SubscriptionTab from '@/components/dashboard/SubscriptionTab';
import { BookOpen, Menu } from 'lucide-react';

// --- Simulation Data ---
// In a real app, this would be fetched from your database/auth provider
const mockUserData = {
    uid: 'user123',
    email: 'client@naaya.com',
    // Simulate active subscription:
    subscription: {
        id: 'sub_active_888',
        planName: 'Plan Famille - Annuel',
        price: 89.99,
        currency: '€',
        interval: 'year' as const,
        status: 'active' as const,
        startDate: new Date('2026-02-20'),
        currentPeriodEnd: new Date('2027-02-20')
    }
};

export default function AbonnementPage() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex flex-1 bg-[#fdfdfd] text-[#1a281f] min-h-screen">
            {/* Sidebar Reused */}
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Main Content Area */}
            <main className="flex-1 transition-all duration-300 bg-[#fdfdfd] flex justify-center">
                <div className="w-full max-w-[72rem] mx-auto px-6 py-8">

                    {/* Mobile Header (same as dashboard/page.tsx) */}
                    <div className="md:hidden flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2">
                            <div className="bg-primary size-8 rounded-full flex items-center justify-center">
                                <BookOpen className="text-white w-4 h-4" />
                            </div>
                            <span className="text-lg font-bold font-quicksand text-naaya-dark">naaya</span>
                        </div>
                        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-naaya-dark">
                            <Menu className="w-8 h-8" />
                        </button>
                    </div>

                    {/* Header Section */}
                    <div className="flex flex-col items-start md:items-center text-left md:text-center mb-10 w-full">
                        <h1 className="text-3xl md:text-4xl font-extrabold text-naaya-dark tracking-tight font-quicksand">Votre abonnement naaya</h1>
                        <p className="text-naaya-dark/70 font-medium mt-2">Gérez votre offre et vos informations de paiement.</p>
                    </div>

                    {/* Content */}
                    <div className="max-w-3xl mx-auto flex flex-col items-start md:items-center w-full">
                        <SubscriptionTab userData={mockUserData} />
                    </div>

                </div>
            </main>
        </div>
    );
}
