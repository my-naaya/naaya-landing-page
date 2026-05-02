import React from 'react';
import type { Metadata } from 'next';
import MagicSnippet from '@/components/MagicSnippet';

export const metadata: Metadata = {
  title: "Salon Naaya",
  description: "Découvrez l'expérience Naaya au salon : la conteuse audio multiculturelle et éco-conçue qui éveille l'imaginaire des enfants de 3 à 8 ans.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function SalonPage() {
  return (
    <>
      {/* 
        Cette page est configurée pour être utilisée lors des salons.
        Elle met l'accent uniquement sur la génération d'histoire.
      */}
      <MagicSnippet />
    </>
  );
}
