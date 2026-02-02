import React, { Suspense, lazy } from 'react';

const App: React.FC = () => {
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    // If we are on the home page, scroll normally
    if (window.location.pathname === '/') {
      e.preventDefault();
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <main className="min-h-screen font-sans selection:bg-naaya-terracotta selection:text-white flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-naaya-cream/90 backdrop-blur-md border-b border-naaya-dark/5 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
          <Link
            to="/"
            className="text-2xl md:text-3xl font-bold text-naaya-terracotta tracking-tight cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            naaya
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/univers-naaya"
              className="text-naaya-dark font-medium hover:text-naaya-terracotta transition-colors hidden md:block"
            >
              L'Univers
            </Link>
            <Link
              to="/boutique"
              className="text-naaya-dark font-medium hover:text-naaya-terracotta transition-colors hidden md:block"
            >
              Boutique
            </Link>
            <Link
              to="/blog"
              className="text-naaya-dark font-medium hover:text-naaya-terracotta transition-colors hidden md:block"
            >
              Blog
            </Link>

            {/* 
                TODO: BOUTON MON COMPTE - À activer plus tard
                <Link to="/connexion" className="text-naaya-dark hover:text-naaya-terracotta hidden md:block">
                  👤 Mon Compte
                </Link>
               */}

            {/* Bouton visible sur mobile mais plus compact */}
            <a
              href="/#newsletter"
              onClick={(e) => handleScroll(e, 'newsletter')}
              className="px-4 py-2 md:px-6 md:py-2 bg-naaya-dark text-naaya-cream rounded-full font-bold text-xs md:text-sm hover:bg-naaya-dark/90 transition-colors shadow-md"
            >
              Pré-commander
            </a>
          </div>
        </div>
      </nav>
      <Suspense fallback={<div className="h-20 bg-naaya-green" />}>
        <Footer />
      </Suspense>
    </main>
  );
};

export default App;
