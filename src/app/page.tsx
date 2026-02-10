import React from 'react';
import Hero from '@/components/Hero';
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
