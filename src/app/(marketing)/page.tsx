import React from 'react';
import type { Metadata } from 'next';
import Hero from '@/components/Hero';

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
import Partners from '@/components/Partners';
import WhyNaaya from '@/components/WhyNaaya';
import HowItWorks from '@/components/HowItWorks';
import Founder from '@/components/Founder';
import Reassurance from '@/components/Reassurance';
import Newsletter from '@/components/Newsletter';

export default function Home() {
  return (
    <>
      <Hero />
      <Partners />
      <WhyNaaya />
      <HowItWorks />
      <Founder />
      <Reassurance />
      <Newsletter />
    </>
  );
}
