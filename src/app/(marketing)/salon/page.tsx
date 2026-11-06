import React from 'react';
import type { Metadata } from 'next';
import Hero from '@/components/Hero';
import Partners from '@/components/Partners';
import WhyNaaya from '@/components/WhyNaaya';
import HowItWorks from '@/components/HowItWorks';
import MagicSnippet from '@/components/MagicSnippet';
import Founder from '@/components/Founder';
import Reassurance from '@/components/Reassurance';

export const metadata: Metadata = {
  title: "Salon naaya - Expérience interactive",
  description: "Découvrez l'expérience naaya au salon : générez une histoire magique personnalisée et découvrez notre conteuse audio multiculturelle.",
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
  alternates: {
    canonical: "/salon/",
  }
};

export default function SalonPage() {
  return (
    <>
      <Hero 
        ctaId="generator" 
        ctaText="Essayer maintenant" 
        secondaryCtaId="how-it-works"
        secondaryCtaText="Découvrir"
      />
      <Partners />
      <WhyNaaya />
      <HowItWorks />
      
      {/* Section Générateur avec ID pour l'ancrage et background d'accentuation */}
      <MagicSnippet id="generator" variant="accent" maintenanceMode={true} />
      
      <Founder />
      <Reassurance />
      
      {/* Note : Newsletter supprimée sur cette page car la collecte se fait via le générateur */}
    </>
  );
}
