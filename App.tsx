import React, { Suspense, lazy } from 'react';
import Hero from './components/Hero';

// Lazy loaded components for performance
const Partners = lazy(() => import('./components/Partners'));
const WhyNaaya = lazy(() => import('./components/WhyNaaya'));
const StoryDemo = lazy(() => import('./components/StoryDemo'));
const HowItWorks = lazy(() => import('./components/HowItWorks'));
const Founder = lazy(() => import('./components/Founder'));
const Reassurance = lazy(() => import('./components/Reassurance'));
const Newsletter = lazy(() => import('./components/Newsletter'));
const Footer = lazy(() => import('./components/Footer'));

const App: React.FC = () => {
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="min-h-screen font-sans selection:bg-naaya-terracotta selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-naaya-cream/90 backdrop-blur-md border-b border-naaya-dark/5 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
          <div
            className="text-2xl md:text-3xl font-bold text-naaya-terracotta tracking-tight cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            naaya
          </div>
          {/* Bouton visible sur mobile mais plus compact */}
          <a
            href="#newsletter"
            onClick={(e) => handleScroll(e, 'newsletter')}
            className="px-4 py-2 md:px-6 md:py-2 bg-naaya-dark text-naaya-cream rounded-full font-bold text-xs md:text-sm hover:bg-naaya-dark/90 transition-colors shadow-md"
          >
            Pré-commander
          </a>
        </div>
      </nav>

      <Hero />

      <Suspense fallback={<div className="h-40 bg-white" />}>
        <Partners />
      </Suspense>

      <Suspense fallback={<div className="h-96 bg-naaya-cream" />}>
        <WhyNaaya />
      </Suspense>

      <Suspense fallback={<div className="h-96 bg-naaya-green" />}>
        <StoryDemo />
      </Suspense>

      <Suspense fallback={<div className="h-96 bg-naaya-cream" />}>
        <HowItWorks />
      </Suspense>

      <Suspense fallback={<div className="h-96 bg-white" />}>
        <Founder />
      </Suspense>

      <Suspense fallback={<div className="h-60 bg-naaya-cream" />}>
        <Reassurance />
      </Suspense>

      <Suspense fallback={<div className="h-60 bg-naaya-dark" />}>
        <Newsletter />
      </Suspense>

      <Suspense fallback={<div className="h-20 bg-naaya-green" />}>
        <Footer />
      </Suspense>
    </main>
  );
};

export default App;
