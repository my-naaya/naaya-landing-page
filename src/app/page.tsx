import React from 'react';
import type { Metadata } from 'next';
import Hero from '@/components/Hero';

export const metadata: Metadata = {
  title: "Naaya - Éveillez l'imaginaire sans écran",
  description: "Découvrez la conteuse audio naaya : des histoires du monde pour les enfants de 3 à 8 ans. Sans écran, sans ondes, fabriquée en France.",
  alternates: {
    canonical: 'https://my-naaya.com',
  },
};
import Partners from '@/components/Partners';
import WhyNaaya from '@/components/WhyNaaya';
import StoryDemo from '@/components/StoryDemo';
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
      <StoryDemo />
      <HowItWorks />
      <Founder />
      <Reassurance />
      <Newsletter />
    </>
  );
}
