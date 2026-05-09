"use client";

import React from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
// Remplacement des Material Icons par Lucide React
import { BookOpen, BookMarked, CreditCard, HelpCircle, UserCircle, LogOut } from 'lucide-react';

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
                            {/* Icône principale de la marque */}
                            <BookOpen className="text-white w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-xl font-bold font-quicksand leading-none tracking-tight">naaya</h1>
                            <p className="text-xs text-white/60 font-medium">Customer Dashboard</p>
                        </div>
                    </div>

                    {/* Nav Items */}
                    <nav className="flex flex-col gap-2">
                        <Link href="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${isActive('/dashboard') ? 'bg-[#1a281f] text-white shadow-lg shadow-[#1a281f]/20' : 'hover:bg-white/10'}`}>
                            {/* Icône "Mes histoires" */}
                            <BookMarked className={`w-6 h-6 ${isActive('/dashboard') ? 'fill-current' : ''}`} />
                            <span className="font-quicksand font-bold">Mes histoires</span>
                        </Link>
                        <Link href="/dashboard/abonnement" className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${isActive('/dashboard/abonnement') ? 'bg-[#1a281f] text-white shadow-lg shadow-[#1a281f]/20' : 'hover:bg-white/10'}`}>
                            {/* Icône "Mon abonnement" */}
                            <CreditCard className={`w-6 h-6 ${isActive('/dashboard/abonnement') ? 'fill-current' : ''}`} />
                            <span className="font-quicksand font-bold">Mon abonnement</span>
                        </Link>
                        <Link href="/dashboard/support" className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${isActive('/dashboard/support') ? 'bg-[#1a281f] text-white shadow-lg shadow-[#1a281f]/20' : 'hover:bg-white/10'}`}>
                            {/* Icône "Support" */}
                            <HelpCircle className={`w-6 h-6 ${isActive('/dashboard/support') ? 'fill-current' : ''}`} />
                            <span className="font-quicksand font-bold">Support</span>
                        </Link>
                        <Link href="/dashboard/profile" className={`flex items-center gap-3 px-4 py-3 rounded-full transition-colors duration-200 ${isActive('/dashboard/profile') ? 'bg-[#1a281f] text-white shadow-lg shadow-[#1a281f]/20' : 'hover:bg-white/10'}`}>
                            {/* Icône "Mon profil" */}
                            <UserCircle className={`w-6 h-6 ${isActive('/dashboard/profile') ? 'fill-current' : ''}`} />
                            <span className="font-quicksand font-bold">Mon profil</span>
                        </Link>
                    </nav>
                </div>

                {/* Footer Sidebar */}
                <div className="flex flex-col gap-4 border-t border-white/10 pt-6">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2 text-white/70 hover:text-white transition-colors w-full text-left"
                    >
                        {/* Icône déconnexion */}
                        <LogOut className="w-6 h-6" />
                        <span className="text-sm font-medium">Déconnexion</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
