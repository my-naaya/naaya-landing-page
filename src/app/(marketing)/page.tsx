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
import ComparisonTable from '@/components/ComparisonTable';
import HowItWorks from '@/components/HowItWorks';
import Founder from '@/components/Founder';
import Reassurance from '@/components/Reassurance';
import FaqAEO from '@/components/FaqAEO';
import Newsletter from '@/components/Newsletter';
import AudioPlayer from '@/components/naaya/AudioPlayer';
import StudioHighlight from '@/components/home/StudioHighlight';

export default function Home() {
  return (
    <>
      <Hero />
      <Partners />
      
      {/* Section Écoute Extrait Audio */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-white to-[#fffde8]/40 border-b border-naaya-dark/5">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Contenu textuel d'introduction à gauche */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-naaya-terracotta/10 border border-naaya-terracotta/20 text-naaya-terracotta text-xs md:text-sm font-bold tracking-wide uppercase">
                <span>Expérience sensorielle</span>
              </div>
              
              <h2 className="text-3xl md:text-5xl font-extrabold text-naaya-dark leading-tight">
                Laissez votre enfant <br />
                <span className="text-naaya-terracotta">s'évader par le son</span>
              </h2>
              
              <p className="text-lg text-naaya-dark/80 max-w-xl leading-relaxed">
                Pas de lumières bleues, pas de notifications. Juste la voix chaleureuse de nos conteurs et des ambiances sonores immersives qui stimulent la créativité naturelle de vos enfants. 
              </p>
              
              <p className="text-base text-naaya-dark/70 max-w-xl leading-relaxed">
                Faites l'expérience naaya dès maintenant : mettez le son, fermez les yeux et laissez-vous emporter par notre extrait exclusif.
              </p>
              
              {/* Petits points forts de l'audio */}
              <div className="flex flex-wrap gap-4 pt-2">
                <span className="inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-naaya-green">
                  <span className="w-1.5 h-1.5 rounded-full bg-naaya-green"></span> Histoires immersives
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-naaya-green">
                  <span className="w-1.5 h-1.5 rounded-full bg-naaya-green"></span> Voix de conteurs professionnels
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-naaya-green">
                  <span className="w-1.5 h-1.5 rounded-full bg-naaya-green"></span> Effets sonores doux
                </span>
              </div>
            </div>
            
            {/* Lecteur audio à droite */}
            <div className="lg:col-span-5 flex justify-center w-full">
              <AudioPlayer 
                src="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Stories%2FHistoire-naaya.mp3?alt=media&token=eb0790cc-6801-4c56-8a7b-7fe56c394a9e"
                title="La Légende du Baobab Sacré" 
                storyteller="Extrait de conte naaya"
              />
            </div>
            
          </div>
        </div>
      </section>

      {/* Section Mise en avant du Studio de personnalisation */}
      <StudioHighlight />

      <WhyNaaya />
      <ComparisonTable />
      <HowItWorks />
      <Founder />
      <Reassurance />
      <FaqAEO />
      <Newsletter />
    </>
  );
}
