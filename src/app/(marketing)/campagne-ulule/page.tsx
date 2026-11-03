import React from 'react';
import type { Metadata } from 'next';
import Hero from '@/components/Hero';
import Partners from '@/components/Partners';
import WorldExplorer from '@/components/home/WorldExplorer';
import ComparisonTable from '@/components/ComparisonTable';
import StudioHighlight from '@/components/home/StudioHighlight';
import Founder from '@/components/Founder';
import FaqAEO from '@/components/FaqAEO';
import Newsletter from '@/components/Newsletter';

// ==========================================================
// Métadonnées SEO et Réseaux Sociaux pour la Campagne Ulule
// ==========================================================
export const metadata: Metadata = {
  title: "naaya x Ulule - Campagne de Financement Participatif | La boîte à histoires sans écran",
  description: "Soutenez le lancement de naaya sur Ulule ! Découvrez la conteuse audio éco-conçue qui reconnecte les enfants à leurs racines à travers des récits du monde. Offres Early Birds exclusives.",
  alternates: {
    canonical: '/campagne-ulule/',
  },
  openGraph: {
    title: "naaya x Ulule - Campagne de Financement Participatif",
    description: "Rejoignez l'aventure naaya sur Ulule ! La conteuse audio sans écran et éco-conçue qui fait voyager les enfants.",
    url: 'https://my-naaya.com/campagne-ulule/',
    siteName: 'naaya',
    locale: 'fr_FR',
    type: 'website',
    images: [
      {
        url: '/assets/header-child.webp',
        width: 1200,
        height: 630,
        alt: "naaya - Campagne de crowdfunding Ulule",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "naaya x Ulule - Campagne de Financement Participatif",
    description: "Soutenez le lancement de la boîte à histoires naaya sur Ulule. Sans écran, sans ondes et 100% réparable.",
    images: ['/assets/header-child.webp'],
  },
};

export default function CampagneUlulePage() {
  return (
    <>
      {/* ── ACTE 1 : L'ÉVEIL SENSORIEL (Hero adapté avec call-to-action de soutien) ── */}
      <Hero 
        ctaId="newsletter" 
        ctaText="Soutenir le projet" 
      />

      {/* ── PARTENAIRES & SOUTIENS INSTITUTIONNELS ── */}
      <Partners />

      {/* ── ACTE 2 : LE VOYAGE DES CONTINENTS (Sélecteur Interactif) ── */}
      <WorldExplorer />

      {/* ── ACTE 3 : L'OBJET VIVANT & ÉCO-CONÇU (Anatomie & Comparatif) ── */}
      <ComparisonTable />

      {/* ── ATELIER CRÉATIF : LE STUDIO DE PERSONNALISATION ── */}
      <StudioHighlight />

      {/* ── ACTE 4 : L'HÉRITAGE HUMAIN (Le Fondateur & Partenaires) ── */}
      <Founder />

      {/* ── ACTE 5 : L'INVITATION AU LANCEMENT ULULE & FAQ ── */}
      <Newsletter />
      <FaqAEO />
    </>
  );
}
