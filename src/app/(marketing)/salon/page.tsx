import React from 'react';
import type { Metadata } from 'next';
import Hero from '@/components/Hero';
import Partners from '@/components/Partners';
import WhyNaaya from '@/components/WhyNaaya';
import HowItWorks from '@/components/HowItWorks';
import Founder from '@/components/Founder';
import Reassurance from '@/components/Reassurance';
import Newsletter from '@/components/Newsletter';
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
        Cette page est une copie de la page d'accueil, 
        spécifiquement configurée pour être utilisée lors des salons.
        Elle n'est pas indexée par les moteurs de recherche.
      */}
      <Hero />
      <Partners />
      <WhyNaaya />
      <HowItWorks />
      <MagicSnippet />
      <Founder />
      <Reassurance />
      <Newsletter />
    </>
  );
}
