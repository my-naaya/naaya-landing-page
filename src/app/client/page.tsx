"use client";

import React, { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import StoriesGrid from '@/components/dashboard/StoriesGrid';
import SyncButton from '@/components/dashboard/SyncButton';

export default function ClientPage() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);

    const handleSync = () => {
        setIsSyncing(true);
        // Simulate sync process
        setTimeout(() => {
            setIsSyncing(false);
        }, 3000);
    };

    return (
        <div className="flex flex-1 bg-[#fdfdfd] text-[#1a281f]">
            {/* Sidebar */}
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Main Content Area */}
            <main className="flex-1 transition-all duration-300 bg-[#fdfdfd] flex justify-center">
                <div className="w-full max-w-[72rem] mx-auto px-6 py-8">

                    {/* Mobile Header with Burger Menu */}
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
                    <div className="flex flex-col items-start md:items-center text-left md:text-center gap-4 mb-10 w-full">
                        <div className="flex flex-col gap-1 items-start md:items-center">
                            <h2 className="text-3xl md:text-4xl font-bold text-[#1a281f] tracking-tight font-quicksand">ma bibliothèque</h2>
                            <p className="text-[#1a281f]/60 font-medium">Gérez vos histoires et synchronisez votre boîte à contes.</p>
                        </div>
                        <SyncButton isSyncing={isSyncing} onSync={handleSync} />
                    </div>

                    {/* Section: Syncing Now (Conditional) */}
                    {isSyncing && (
                        <div className="mb-12 animate-fade-in">
                            <h3 className="text-xl font-bold mb-6 text-naaya-dark/80 flex items-center gap-2 font-quicksand">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                                </span>
                                En cours de synchronisation
                            </h3>
                            <div className="bg-white rounded-xl p-6 shadow-sm border border-primary/10 flex items-center gap-6 max-w-2xl">
                                <div className="relative size-32 shrink-0 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <span className="material-symbols-outlined text-gray-400 text-4xl">image</span>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h4 className="text-lg font-bold font-quicksand">L'Odyssée de l'Espace</h4>
                                            <p className="text-sm text-naaya-dark/50">Synchronisation vers la boîte...</p>
                                        </div>
                                        <span className="text-primary font-bold text-sm">60%</span>
                                    </div>
                                    {/* Progress Bar */}
                                    <div className="w-full bg-primary/10 rounded-full h-1">
                                        <div className="bg-primary h-1 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Stories Grid */}
                    <StoriesGrid />
                </div>
            </main>
        </div>
    );
}
