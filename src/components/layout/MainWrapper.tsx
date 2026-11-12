'use client';

import { usePathname } from 'next/navigation';

export default function MainWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Si on est dans le "Kiosk Mode" (ex: tunnel de feedback)
  // On enlève le padding top qui laisse la place au header fixe
  const isKioskMode = pathname?.includes('/feedback') || pathname?.includes('/jeu-concours') || pathname?.includes('/quiz');

  return (
    <main id="main-content" className={`flex-grow flex flex-col ${isKioskMode ? 'pt-0' : 'pt-16 md:pt-20'}`}>
      {children}
    </main>
  );
}
