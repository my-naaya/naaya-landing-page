"use client";

import React from 'react';
// Remplacement des Material Icons par Lucide React
import { RefreshCw } from 'lucide-react';

interface SyncButtonProps {
    isSyncing: boolean;
    onSync: () => void;
    unsyncedCount?: number;
}

export default function SyncButton({ isSyncing, onSync, unsyncedCount = 0 }: SyncButtonProps) {
    const isUpToDate = unsyncedCount === 0;

    return (
        <button
            onClick={onSync}
            disabled={isSyncing}
            className={`flex items-center gap-2.5 px-8 py-4 rounded-full font-bold shadow-lg transition-all active:scale-95 disabled:opacity-80 disabled:cursor-not-allowed ${
                isUpToDate
                    ? 'bg-naaya-green hover:bg-[#131d17] text-white shadow-naaya-green/20'
                    : 'bg-naaya-terracotta hover:bg-[#cb420f] text-white shadow-naaya-terracotta/30 animate-pulse-subtle'
            }`}
        >
            {/* Icône synchronisation avec animation de rotation */}
            <RefreshCw className={`w-5 h-5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>
                {isSyncing
                    ? 'Transfert vers la boîte...'
                    : isUpToDate
                    ? 'Boîte naaya à jour (Resynchroniser)'
                    : `Transférer vers la boîte (${unsyncedCount} conte${unsyncedCount > 1 ? 's' : ''})`}
            </span>
        </button>
    );
}
