'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

export default function FeedbackSuccessPage() {
    
    // Animation simple au montage (facultatif si un framework d'animation est présent, ici on joue sur l'opacité)
    useEffect(() => {
        const container = document.getElementById('success-message');
        if (container) {
            container.classList.remove('opacity-0', 'translate-y-4');
            container.classList.add('opacity-100', 'translate-y-0');
        }
    }, []);

    return (
        <div className="min-h-screen bg-naaya-cream flex items-center justify-center p-6 font-body">
            <div 
                id="success-message"
                className="w-full max-w-md bg-white rounded-3xl shadow-xl p-10 text-center transform opacity-0 translate-y-4 transition-all duration-700 ease-out border border-naaya-yellow-300/60"
            >
                {/* Icône animée ou Icône fixe stylisée */}
                <div className="w-24 h-24 bg-naaya-yellow/50 rounded-full mx-auto flex items-center justify-center mb-8">
                    <span className="text-5xl animate-bounce" role="img" aria-label="party">✨</span>
                </div>
                
                <h1 className="text-3xl font-heading font-bold text-naaya-dark mb-4">
                    Merci infiniment !
                </h1>
                
                <p className="text-naaya-dark/80 font-medium mb-10 text-lg leading-relaxed font-body">
                    Votre avis est une pépite pour nous. C&apos;est grâce à vos retours que nous construisons le futur de naaya.
                </p>

                <Link
                    href="/"
                    className={`${HAND_DRAWN_CTA_BASE} inline-flex items-center justify-center w-full py-4 bg-naaya-terracotta text-white font-heading font-bold text-lg shadow-lg hover:bg-naaya-terracotta-dark`}
                >
                    <HandDrawnPillOutline />
                    <span className="relative z-10">Retour à l&apos;accueil</span>
                </Link>
                
                <p className="mt-8 text-sm text-naaya-muted italic">
                    À très vite pour de nouvelles histoires 💛
                </p>
            </div>
        </div>
    );
}
