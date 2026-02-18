"use client";

import React, { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import ProfileForm from '@/components/dashboard/ProfileForm';

export default function ProfilePage() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex flex-1 bg-naaya-cream text-naaya-green min-h-screen">
            {/* Sidebar Reused */}
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Main Content Area */}
            <main className="flex-1 md:ml-72 transition-all duration-300 bg-naaya-cream">
                <div className="w-full max-w-[72rem] mx-auto px-6 py-8">

                    {/* Mobile Header */}
                    <div className="md:hidden flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2">
                            <div className="bg-primary size-8 rounded-full flex items-center justify-center">
                                <span className="material-symbols-outlined text-white text-sm">auto_stories</span>
                            </div>
                            <h1 className="text-lg font-bold font-quicksand">naaya</h1>
                        </div>
                        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-naaya-dark">
                            <span className="material-symbols-outlined text-3xl">menu</span>
                        </button>
                    </div>

                    {/* Header Section */}
                    <div className="mb-10">
                        <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark tracking-tight font-quicksand">Mon Compte</h2>
                        <p className="text-naaya-dark/60 font-medium mt-2">
                            Gérez vos informations personnelles et vos préférences.
                        </p>
                    </div>

                    {/* Profile Form */}
                    <div className="max-w-2xl">
                        <ProfileForm />
                    </div>

                </div>
            </main>
        </div>
    );
}
