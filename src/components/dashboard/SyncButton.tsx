"use client";

import React from 'react';
// Remplacement des Material Icons par Lucide React
import { RefreshCw } from 'lucide-react';

interface SyncButtonProps {
    isSyncing: boolean;
    onSync: () => void;
}

export default function SyncButton({ isSyncing, onSync }: SyncButtonProps) {
    return (
        <button
            onClick={onSync}
            disabled={isSyncing}
            className="flex items-center gap-2 bg-primary hover:bg-[#d64512] text-white px-8 py-4 rounded-full font-bold shadow-xl shadow-primary/30 transition-all active:scale-95 disabled:opacity-80 disabled:cursor-not-allowed"
        >
            {/* Icône synchronisation avec animation de rotation */}
            <RefreshCw className={`w-5 h-5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Synchronisation...' : 'Tout synchroniser'}</span>
        </button>
    );
}
