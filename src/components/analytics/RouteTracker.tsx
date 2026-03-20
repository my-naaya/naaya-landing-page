'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, Suspense } from 'react';

/**
 * Composant interne gérant la logique de tracking
 * Doit être enveloppé dans Suspense pour l'utilisation de useSearchParams
 */
function RouteTrackerContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Si dataLayer existe (GTM chargé)
    if (typeof window !== 'undefined' && (window as any).dataLayer) {
      const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '');
      
      // Envoi de l'événement GTM pour simuler une vue de page
      (window as any).dataLayer.push({
        event: 'page_view',
        page_path: url,
        page_title: document.title,
      });
    }
  }, [pathname, searchParams]);

  return null; // Ce composant ne rend rien visuellement
}

/**
 * Composant RouteTracker global
 * Permet de tracker les navigations SPA sur Next.js pour GA4/GTM
 */
export default function RouteTracker() {
  return (
    <Suspense fallback={null}>
      <RouteTrackerContent />
    </Suspense>
  );
}
