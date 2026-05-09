"use client";

import React from 'react';
import Link from 'next/link';
import { Home, ArrowLeft, Ghost } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#fffce8] flex flex-col items-center justify-center px-6 text-center">
      {/* Animation de l'icône */}
      <div className="mb-8 animate-bounce">
        <div className="relative">
          <Ghost className="w-24 h-24 text-[#e94e16] opacity-20" />
          <div className="absolute inset-0 flex items-center justify-center">
             <span className="text-6xl font-bold text-[#e94e16]">404</span>
          </div>
        </div>
      </div>

      {/* Texte principal */}
      <h1 className="text-4xl md:text-5xl font-bold text-[#1a281f] mb-4 font-heading">
        Oups ! Cette histoire n&apos;existe pas encore.
      </h1>
      
      <p className="text-lg text-[#1a281f]/70 max-w-md mb-12 leading-relaxed">
        Il semble que vous vous soyez perdu dans la forêt des contes. 
        Ne vous inquiétez pas, le chemin du retour est juste ici.
      </p>

      {/* Boutons d'action */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Link 
          href="/"
          className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#e94e16] text-white font-bold rounded-full hover:bg-[#d84513] transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 active:scale-95"
        >
          <Home className="w-5 h-5" />
          Retour à l&apos;accueil
        </Link>
        
        <button 
          onClick={() => window.history.back()}
          className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-[#1a281f] font-bold rounded-full border-2 border-[#1a281f]/10 hover:border-[#1a281f]/30 transition-all hover:bg-white/50"
        >
          <ArrowLeft className="w-5 h-5" />
          Page précédente
        </button>
      </div>

      {/* Éléments décoratifs */}
      <div className="mt-20 flex gap-4 opacity-10">
        <div className="w-3 h-3 rounded-full bg-[#e94e16]"></div>
        <div className="w-3 h-3 rounded-full bg-[#e94e16]"></div>
        <div className="w-3 h-3 rounded-full bg-[#e94e16]"></div>
      </div>
    </div>
  );
}
