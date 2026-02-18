"use client";

import React from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            router.push('/test-auth');
        } catch (error) {
            console.error("Erreur déconnexion:", error);
        }
    };

    const isActive = (path: string) => {
        if (!pathname) return false;
        // Handle exact match or match with trailing slash (due to next.config.ts trailingSlash: true)
        return pathname === path || pathname === `${path}/`;
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed top-0 left-0 h-full w-72 bg-naaya-dark text-white z-30
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static md:flex-shrink-0 md:h-auto
        flex flex-col justify-between p-6
      `}>
                <div className="flex flex-col gap-8">
                    {/* Logo/Brand */}
                    <div className="flex items-center gap-3 px-2">
                        <div className="bg-primary size-10 rounded-full flex items-center justify-center">
                            <span className="material-symbols-outlined text-white">auto_stories</span>
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-xl font-bold font-quicksand leading-none tracking-tight">naaya</h1>
                            <p className="text-xs text-white/60 font-medium">Customer Dashboard</p>
                        </div>
                    </div>

                    {/* Nav Items */}
                    <nav className="flex flex-col gap-2">
                        <Link href="/client" className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${isActive('/client') ? 'bg-[#e87c42] text-white shadow-lg shadow-[#e87c42]/20' : 'hover:bg-white/10'}`}>
                            <span className="material-symbols-outlined text-[24px]" style={isActive('/client') ? { fontVariationSettings: "'FILL' 1" } : {}}>home</span>
                            <span className="text-sm font-medium">Accueil</span>
                        </Link>
                        <Link href="/client/bibliotheque" className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${isActive('/client/bibliotheque') ? 'bg-[#e87c42] text-white shadow-lg shadow-[#e87c42]/20' : 'hover:bg-white/10'}`}>
                            <span className="material-symbols-outlined text-[24px]" style={isActive('/client/bibliotheque') ? { fontVariationSettings: "'FILL' 1" } : {}}>library_books</span>
                            <span className="text-sm font-medium">Ma bibliothèque</span>
                        </Link>
                        <Link href="/client/abonnement" className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${isActive('/client/abonnement') ? 'bg-[#e87c42] text-white shadow-lg shadow-[#e87c42]/20' : 'hover:bg-white/10'}`}>
                            <span className="material-symbols-outlined text-[24px]" style={isActive('/client/abonnement') ? { fontVariationSettings: "'FILL' 1" } : {}}>credit_card</span>
                            <span className="text-sm font-medium">Abonnement</span>
                        </Link>
                        <Link href="/client/support" className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${isActive('/client/support') ? 'bg-[#e87c42] text-white shadow-lg shadow-[#e87c42]/20' : 'hover:bg-white/10'}`}>
                            <span className="material-symbols-outlined text-[24px]" style={isActive('/client/support') ? { fontVariationSettings: "'FILL' 1" } : {}}>help_outline</span>
                            <span className="text-sm font-medium">Aide & Support</span>
                        </Link>
                        <Link href="/client/profile" className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${isActive('/client/profile') ? 'bg-[#e87c42] text-white shadow-lg shadow-[#e87c42]/20' : 'hover:bg-white/10'}`}>
                            <span className="material-symbols-outlined text-[24px]" style={isActive('/client/profile') ? { fontVariationSettings: "'FILL' 1" } : {}}>account_circle</span>
                            <span className="text-sm font-medium">Mon compte</span>
                        </Link>
                    </nav>
                </div>

                {/* Footer Sidebar */}
                <div className="flex flex-col gap-4 border-t border-white/10 pt-6">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2 text-white/70 hover:text-white transition-colors w-full text-left"
                    >
                        <span className="material-symbols-outlined text-[24px]">logout</span>
                        <span className="text-sm font-medium">Déconnexion</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
