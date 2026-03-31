"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function RemerciementPage() {
    
    // Smooth animation on mount
    useEffect(() => {
        const container = document.getElementById('success-container');
        if (container) {
            container.classList.remove('opacity-0', 'translate-y-8');
            container.classList.add('opacity-100', 'translate-y-0');
        }
    }, []);

    return (
        <main className="min-h-screen bg-naaya-cream flex items-center justify-center p-6 bg-cover bg-center transition-all duration-700">
            <div 
                id="success-container"
                className="w-full max-w-lg bg-white rounded-[2rem] shadow-xl p-10 md:p-14 text-center transform opacity-0 translate-y-8 transition-all duration-1000 ease-out"
            >
                <div className="w-24 h-24 bg-naaya-cream rounded-full mx-auto flex items-center justify-center mb-8 shadow-inner">
                    <span className="text-5xl" role="img" aria-label="party">🎉</span>
                </div>
                
                <h1 className="text-3xl md:text-4xl font-heading font-bold text-naaya-dark mb-4">
                    Merci Infiniment !
                </h1>
                
                <p className="text-naaya-dark/80 font-medium mb-10 text-lg leading-relaxed">
                    Votre avis compte énormément pour nous. C'est grâce à vos retours que nous pourrons concevoir la meilleure expérience "naaya" pour vos enfants.
                </p>

                <Link
                    href="/"
                    className="inline-block w-full py-4 bg-naaya-terracotta text-white font-heading font-bold text-lg rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
                >
                    Retour aux histoires
                </Link>
            </div>
        </main>
    );
}
