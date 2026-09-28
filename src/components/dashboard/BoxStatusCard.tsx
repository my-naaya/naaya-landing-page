"use client";

import React from 'react';
import { Wifi, Battery, HardDrive, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { BoxSyncState } from '@/services/boxSync';

interface BoxStatusCardProps {
    boxState: BoxSyncState;
    totalStoriesCount: number;
    isSyncing: boolean;
}

export default function BoxStatusCard({ boxState, totalStoriesCount, isSyncing }: BoxStatusCardProps) {
    const syncedCount = boxState.syncedStoryIds.length;
    const storagePercent = Math.min(100, Math.round((syncedCount / (boxState.storageLimit || 30)) * 100));

    // Formatage de la date de dernière synchronisation
    const formatLastSync = (date?: Date | null) => {
        if (!date) return "Aucune synchronisation récente";
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

        if (diffMins < 2) return "À l'instant";
        if (diffMins < 60) return `Il y a ${diffMins} min`;
        if (diffHours < 24) return `Il y a ${diffHours} h`;
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    };

    return (
        <div className="bg-white rounded-2xl p-6 border border-naaya-dark/10 shadow-sm mb-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                
                {/* 1. Informations de la boîte */}
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-naaya-cream border-2 border-naaya-terracotta/20 flex items-center justify-center shrink-0">
                        <Sparkles className="w-7 h-7 text-naaya-terracotta" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h2 className="text-xl font-bold font-quicksand text-naaya-dark">
                                {boxState.boxName}
                            </h2>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                Wi-Fi Actif
                            </span>
                        </div>
                        <p className="text-xs text-naaya-dark/60 mt-1 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            Dernière synchronisation : <strong className="text-naaya-dark">{formatLastSync(boxState.lastSyncedAt)}</strong>
                        </p>
                    </div>
                </div>

                {/* 2. Indicateurs techniques (Batterie & Stockage) */}
                <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 md:w-auto w-full">
                    {/* Batterie */}
                    <div className="flex items-center gap-3 bg-naaya-cream/50 px-4 py-3 rounded-xl border border-naaya-dark/5">
                        <Battery className="w-5 h-5 text-naaya-green" />
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-naaya-dark/60">Batterie</p>
                            <p className="text-sm font-bold text-naaya-dark">{boxState.batteryLevel}%</p>
                        </div>
                    </div>

                    {/* Mémoire / Histoires */}
                    <div className="flex items-center gap-3 bg-naaya-cream/50 px-4 py-3 rounded-xl border border-naaya-dark/5">
                        <HardDrive className="w-5 h-5 text-naaya-terracotta" />
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-naaya-dark/60">Contes chargés</p>
                            <p className="text-sm font-bold text-naaya-dark">{syncedCount} / {boxState.storageLimit}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Jauge visuelle de remplissage de la boîte */}
            <div className="mt-5 pt-4 border-t border-naaya-dark/5">
                <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="text-naaya-dark/70 font-medium">Capacité mémoire de la boîte</span>
                    <span className="font-bold text-naaya-dark">{storagePercent}% occupé</span>
                </div>
                <div className="w-full bg-naaya-cream rounded-full h-2.5 overflow-hidden border border-naaya-dark/5">
                    <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                            isSyncing 
                                ? 'bg-naaya-terracotta animate-pulse' 
                                : 'bg-gradient-to-r from-naaya-yellow to-naaya-terracotta'
                        }`}
                        style={{ width: `${Math.max(8, storagePercent)}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
