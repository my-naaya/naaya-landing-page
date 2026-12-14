"use client";

import React from 'react';
import Link from 'next/link';
import { Home, ArrowLeft, Ghost } from 'lucide-react';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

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
          className={`${HAND_DRAWN_CTA_BASE} gap-2 px-8 py-4 bg-naaya-terracotta text-white font-bold hover:bg-naaya-terracotta/90 whitespace-nowrap`}
        >
          <HandDrawnPillOutline />
          <Home className="relative z-10 w-5 h-5" />
          <span className="relative z-10">Retour à l&apos;accueil</span>
        </Link>
        
        <button 
          onClick={() => window.history.back()}
          className={`${HAND_DRAWN_CTA_BASE} gap-2 px-8 py-4 bg-white text-naaya-dark font-bold hover:bg-white/80 whitespace-nowrap cursor-pointer`}
        >
          <HandDrawnPillOutline />
          <ArrowLeft className="relative z-10 w-5 h-5" />
          <span className="relative z-10">Page précédente</span>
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
