'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Download, X, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

/**
 * PwaInstallBanner - Bannière discrète d'installation PWA
 *
 * Détecte si le site peut être installé :
 * - Sur Android/Chrome/Edge via l'événement standard `beforeinstallprompt`.
 * - Sur iOS Safari via la détection du User Agent et de l'état standalone.
 *
 * Mémorise le refus de l'utilisateur dans localStorage pour éviter toute intrusion.
 */
export default function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState<boolean>(false);
  const [showIosGuide, setShowIosGuide] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà en mode PWA standalone (déjà installé)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      return;
    }

    // Vérifier si l'utilisateur a déjà fermé la bannière récemment (7 jours)
    const dismissedAt = localStorage.getItem('naaya_pwa_dismissed');
    if (dismissedAt) {
      const diffDays = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60 * 24);
      if (diffDays < 7) {
        return;
      }
    }

    // Détection iOS Safari
    const ua = window.navigator.userAgent.toLowerCase();
    const isAppleDevice = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);

    if (isAppleDevice && isSafari) {
      const timer = setTimeout(() => {
        setIsIos(true);
        setIsVisible(true);
      }, 4000);
      return () => clearTimeout(timer);
    }

    // Écouteur pour Chrome / Android / Edge
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Afficher la bannière avec un léger délai d'accueil
      setTimeout(() => setIsVisible(true), 3000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIos) {
      setShowIosGuide(true);
      return;
    }

    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setShowIosGuide(false);
    localStorage.setItem('naaya_pwa_dismissed', Date.now().toString());
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Installation de l&apos;application naaya"
      className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-6 md:max-w-md animate-in fade-in slide-in-from-bottom-5 duration-300"
    >
      <div className="bg-naaya-cream border-2 border-naaya-coral-200 rounded-2xl shadow-xl shadow-naaya-dark/10 p-4 text-naaya-dark backdrop-blur-md">
        <div className="flex items-start gap-3">
          {/* Logo miniature naaya */}
          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white p-1 shadow-sm flex-shrink-0 border border-naaya-coral-200/70">
            <Image
              src="/icons/icon-192x192.png"
              alt="Logo naaya"
              width={48}
              height={48}
              className="object-contain w-full h-full"
            />
          </div>

          {/* Description */}
          <div className="flex-1 min-w-0 pr-1">
            <h3 className="font-bold text-sm text-naaya-dark font-sans">
              Installer l&apos;application naaya
            </h3>
            <p className="text-xs text-naaya-dark/80 mt-0.5 line-clamp-2">
              Accédez à la boîte à histoires directement depuis votre écran d&apos;accueil, sans passer par le navigateur.
            </p>
          </div>

          {/* Bouton fermer */}
          <button
            onClick={handleDismiss}
            aria-label="Fermer l&apos;invitation d&apos;installation"
            className="text-naaya-muted hover:text-naaya-dark p-1 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Instructions spécifiques iOS */}
        {showIosGuide && (
          <div className="mt-3 p-3 bg-white/80 rounded-xl text-xs text-naaya-dark border border-naaya-coral-200/80 space-y-1.5 animate-in fade-in duration-200">
            <p className="font-medium flex items-center gap-1.5">
              <span>Sur iPhone / iPad :</span>
            </p>
            <ol className="list-decimal list-inside space-y-1 text-naaya-dark/85">
              <li>
                Touchez le bouton <Share className="w-3.5 h-3.5 inline text-naaya-terracotta mx-0.5" /> <strong>Partager</strong> en bas de Safari.
              </li>
              <li>
                Faites défiler et sélectionnez <strong>« Sur l&apos;écran d&apos;accueil »</strong>.
              </li>
              <li>
                Touchez <strong>Ajouter</strong> en haut à droite.
              </li>
            </ol>
          </div>
        )}

        {/* Boutons d'action */}
        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            onClick={handleDismiss}
            className="text-xs font-medium text-naaya-muted hover:text-naaya-dark px-3 py-1.5 rounded-full transition-colors"
          >
            Plus tard
          </button>
          <button
            onClick={handleInstallClick}
            className="text-xs font-semibold bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white px-4 py-1.5 rounded-full shadow-sm hover:shadow transition-all duration-200 flex items-center gap-1.5 active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isIos && showIosGuide ? "Compris" : "Installer l'app"}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
