"use client";

import React from 'react';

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
            <span className={`material-symbols-outlined ${isSyncing ? 'animate-spin' : ''}`}>
                sync
            </span>
            <span>{isSyncing ? 'Synchronisation...' : 'Tout synchroniser'}</span>
        </button>
    );
}
