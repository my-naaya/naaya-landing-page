"use client";

import React from 'react';
import Link from 'next/link';
import { Home, ArrowLeft, Ghost } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-naaya-cream flex flex-col items-center justify-center px-6 text-center">
      {/* Animation de l'icône */}
      <div className="mb-8 animate-bounce">
        <div className="relative">
          <Ghost className="w-24 h-24 text-naaya-terracotta opacity-20" />
          <div className="absolute inset-0 flex items-center justify-center">
             <span className="text-[clamp(3.5rem,10vw,5rem)] font-bold text-naaya-terracotta font-heading">404</span>
          </div>
        </div>
      </div>

      {/* Texte principal */}
      <h1 className="text-[clamp(1.75rem,5vw,2.75rem)] font-bold text-naaya-dark mb-4 font-heading leading-tight">
        Oups ! Cette histoire n&apos;existe pas encore.
      </h1>
      
      <p className="text-base md:text-lg text-naaya-dark/70 max-w-md mb-12 leading-relaxed">
        Il semble que vous vous soyez perdu dans la forêt des contes. 
        Ne vous inquiétez pas, le chemin du retour est juste ici.
      </p>

      {/* Boutons d'action */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Link 
          href="/"
          className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-naaya-terracotta text-white font-bold rounded-full hover:bg-naaya-terracotta/90 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 active:scale-95 whitespace-nowrap"
        >
          <Home className="w-5 h-5" />
          Retour à l&apos;accueil
        </Link>
        
        <button 
          onClick={() => window.history.back()}
          className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-naaya-dark font-bold rounded-full border-2 border-naaya-dark/10 hover:border-naaya-dark/30 transition-all hover:bg-white/80 whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          Page précédente
        </button>
      </div>

      {/* Éléments décoratifs */}
      <div className="mt-20 flex gap-4 opacity-10">
        <div className="w-3 h-3 rounded-full bg-naaya-terracotta"></div>
        <div className="w-3 h-3 rounded-full bg-naaya-terracotta"></div>
        <div className="w-3 h-3 rounded-full bg-naaya-terracotta"></div>
      </div>
    </div>
  );
}
