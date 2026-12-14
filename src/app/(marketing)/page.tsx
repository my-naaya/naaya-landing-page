import React from 'react';
import type { Metadata } from 'next';
import Hero from '@/components/Hero';
import Partners from '@/components/Partners';
import WorldExplorer from '@/components/home/WorldExplorer';
import ComparisonTable from '@/components/ComparisonTable';
import StudioHighlight from '@/components/home/StudioHighlight';
import Founder from '@/components/Founder';
import FaqAEO from '@/components/FaqAEO';
import ReservationSection from '@/components/ReservationSection';

export const metadata: Metadata = {
  title: "naaya - La boîte à histoires sans écran qui célèbre la diversité",
  description: "Découvrez naaya, la conteuse audio éco-conçue qui reconnecte les enfants à leurs racines à travers des récits du monde. Fabriquée en France, sans ondes et 100% réparable.",
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "naaya - L'éveil par l'imaginaire et la diversité",
    description: "Plus qu'une boîte à histoires, un héritage culturel à transmettre. Découvrez la magie naaya.",
  }
};

export default function Home() {
  return (
    <div className="font-body">
      {/* ── ACTE 1 : L'ÉVEIL SENSORIEL (Hero) ── */}
      <Hero 
        secondaryCtaText="Je découvre naaya" 
        secondaryCtaHref="/boutique/" 
        showBackgroundPictos={true}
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

      {/* ── ACTE 5 : LE PARCOURS DE RÉSERVATION & FAQ ── */}
      <ReservationSection />
      <FaqAEO />
    </div>
  );
}
