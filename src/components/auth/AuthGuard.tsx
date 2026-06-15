"use client";

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const router = useRouter();

    useEffect(() => {
        // Surveiller l'état de l'authentification Firebase
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user && !user.isAnonymous) {
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
                // Si l'utilisateur n'est pas connecté ou est un invité anonyme
                if (user && user.isAnonymous) {
                    console.info("[AuthGuard] Accès refusé à l'utilisateur anonyme.");
                }
                router.push('/connexion');
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [router]);

    // Afficher un écran de chargement (loader) tant qu'on ne connaît pas l'état auth
    if (loading) {
        return (
            <div className="flex flex-col h-screen w-full items-center justify-center bg-[#fdfdfd] gap-4">
                <span className="relative flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-naaya-terracotta opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-naaya-terracotta"></span>
                </span>
                <p className="text-naaya-dark/60 font-quicksand font-medium text-sm">Vérification de l'accès...</p>
            </div>
        );
    }

    // Ne rien rendre pendant la redirection si on n'est pas authentifié
    if (!isAuthenticated) return null;

    // Rendre le contenu protégé
    return <>{children}</>;
}
