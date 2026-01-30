import React from 'react';
import Hero from './components/Hero';
import Partners from './components/Partners';
import WhyNaaya from './components/WhyNaaya';
import HowItWorks from './components/HowItWorks';
import StoryDemo from './components/StoryDemo';
import Founder from './components/Founder';
import Newsletter from './components/Newsletter';
import Footer from './components/Footer';
import CookieConsent from './components/CookieConsent';
import { IconEcoLeaf, IconWifiOff, IconMontessori } from './components/Icons';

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
      <Partners />
      <WhyNaaya />
      <StoryDemo />
      <HowItWorks />
      <Founder />

      {/* Section Réassurance Mise en Avant */}
      <section className="py-12 md:py-20 bg-naaya-cream border-t border-naaya-dark/5">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">

            {/* Eco-conçu */}
            <div className="flex flex-col items-start text-left p-6 md:p-8 rounded-3xl bg-white border border-naaya-dark/5 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-naaya-green/10 flex items-center justify-center mb-4 md:mb-6 text-naaya-green">
                <IconEcoLeaf className="w-6 h-6 md:w-8 md:h-8" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-naaya-dark mb-2 md:mb-3">Eco-conçu</h3>
              <p className="text-naaya-dark/70 text-base md:text-lg leading-relaxed max-w-xs">
                Bois issu de forêts gérées durablement et plastiques recyclés. Une démarche responsable de A à Z.
              </p>
            </div>

            {/* Sans ondes */}
            <div className="flex flex-col items-start text-left p-6 md:p-8 rounded-3xl bg-white border border-naaya-dark/5 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-naaya-terracotta/10 flex items-center justify-center mb-4 md:mb-6 text-naaya-terracotta">
                <IconWifiOff className="w-6 h-6 md:w-8 md:h-8" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-naaya-dark mb-2 md:mb-3">Sans ondes</h3>
              <p className="text-naaya-dark/70 text-base md:text-lg leading-relaxed max-w-xs">
                Pas de Wi-Fi, pas de Bluetooth. Juste le son pur et la sécurité pour le cerveau de vos enfants.
              </p>
            </div>

            {/* Montessori */}
            <div className="flex flex-col items-start text-left p-6 md:p-8 rounded-3xl bg-white border border-naaya-dark/5 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-naaya-sage/30 flex items-center justify-center mb-4 md:mb-6 text-naaya-dark">
                <IconMontessori className="w-6 h-6 md:w-8 md:h-8" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-naaya-dark mb-2 md:mb-3">Montessori Friendly</h3>
              <p className="text-naaya-dark/70 text-base md:text-lg leading-relaxed max-w-xs">
                Une interface intuitive conçue pour favoriser l'autonomie et la manipulation par les tout-petits.
              </p>
            </div>

          </div>
        </div>
      </section>

      <Newsletter />
      <Footer />
      <CookieConsent />
    </main>
  );
};

export default App;