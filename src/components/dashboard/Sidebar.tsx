"use client";

import React from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { BookOpen, BookMarked, CreditCard, HelpCircle, UserCircle, LogOut, Radio } from 'lucide-react';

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
            router.push('/connexion');
        } catch (error) {
            console.error("Erreur déconnexion:", error);
        }
    };

    const isActive = (path: string) => {
        if (!pathname) return false;
        // Correspondance exacte ou avec slash final (due à next.config.ts trailingSlash: true)
        return pathname === path || pathname === `${path}/`;
    };

    return (
        <>
            {/* Overlay Mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Desktop & Mobile */}
            <aside className={`
                fixed top-0 left-0 h-full w-72 bg-naaya-dark text-white z-30
                transform transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                md:translate-x-0 md:static md:flex-shrink-0 md:h-auto
                flex flex-col justify-between p-6
            `}>
                <div className="flex flex-col gap-8">
                    {/* Logo & Identité naaya */}
                    <div className="flex items-center gap-3 px-2">
                        <div className="bg-naaya-terracotta size-10 rounded-full flex items-center justify-center shadow-sm">
                            <BookOpen className="text-white w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-xl font-bold font-quicksand leading-none tracking-tight">naaya</h1>
                            <p className="text-xs text-white/70 font-medium mt-0.5">Espace Famille</p>
                        </div>
                    </div>

                    {/* Liens de navigation */}
                    <nav className="flex flex-col gap-2">
                        <Link 
                            href="/dashboard" 
                            className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${
                                isActive('/dashboard') 
                                    ? 'bg-naaya-terracotta text-white shadow-md shadow-naaya-terracotta/20 font-bold' 
                                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            <BookMarked className={`w-5 h-5 ${isActive('/dashboard') ? 'fill-current' : ''}`} />
                            <span className="font-quicksand">Mes histoires & boîte</span>
                        </Link>

                        <Link 
                            href="/dashboard/abonnement" 
                            className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${
                                isActive('/dashboard/abonnement') 
                                    ? 'bg-naaya-terracotta text-white shadow-md shadow-naaya-terracotta/20 font-bold' 
                                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            <CreditCard className={`w-5 h-5 ${isActive('/dashboard/abonnement') ? 'fill-current' : ''}`} />
                            <span className="font-quicksand">Mon abonnement</span>
                        </Link>

                        <Link 
                            href="/dashboard/support" 
                            className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${
                                isActive('/dashboard/support') 
                                    ? 'bg-naaya-terracotta text-white shadow-md shadow-naaya-terracotta/20 font-bold' 
                                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            <HelpCircle className={`w-5 h-5 ${isActive('/dashboard/support') ? 'fill-current' : ''}`} />
                            <span className="font-quicksand">Support & aide</span>
                        </Link>

                        <Link 
                            href="/dashboard/profile" 
                            className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${
                                isActive('/dashboard/profile') 
                                    ? 'bg-naaya-terracotta text-white shadow-md shadow-naaya-terracotta/20 font-bold' 
                                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            <UserCircle className={`w-5 h-5 ${isActive('/dashboard/profile') ? 'fill-current' : ''}`} />
                            <span className="font-quicksand">Mon profil</span>
                        </Link>
                    </nav>
                </div>

                {/* Pied de la barre latérale : État boîte & Déconnexion */}
                <div className="flex flex-col gap-4 border-t border-white/10 pt-6">
                    {/* Badge discret de connexion boîte */}
                    <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
                        <span className="flex items-center gap-2 text-white/80 font-medium">
                            <Radio className="w-3.5 h-3.5 text-green-400 animate-pulse" />
                            Boîte connectée
                        </span>
                        <span className="text-[11px] text-green-400 font-bold">Prête</span>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-3 py-2 text-white/70 hover:text-white transition-colors w-full text-left rounded-lg hover:bg-white/5"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="text-sm font-medium">Déconnexion</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
