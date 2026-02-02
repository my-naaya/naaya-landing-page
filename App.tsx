import React, { Suspense, lazy } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';

// Lazy load Footer globally
const Footer = lazy(() => import('./components/Footer'));

// Public pages
const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));

// --- BLOG PAGES ---
const BlogListPage = lazy(() => import('./pages/blog/BlogListPage'));
const BlogPostPage = lazy(() => import('./pages/blog/BlogPostPage'));

// --- LEGAL PAGES (Static) ---
const TermsOfServicePage = lazy(() => import('./pages/legal/TermsOfServicePage'));
const CookiesPage = lazy(() => import('./pages/legal/CookiesPage'));
const LegalMentionsPage = lazy(() => import('./pages/legal/LegalMentionsPage'));
const PrivacyPage = lazy(() => import('./pages/legal/PrivacyPage'));

// --- DRAFT / ACCOUNT PAGES (Not publicly linked) ---
const OffersPage = lazy(() => import('./pages/OffersPage'));
const NaayaUniversePage = lazy(() => import('./pages/NaayaUniversePage'));
const PurchaseSuccessPage = lazy(() => import('./pages/PurchaseSuccessPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const AccountLayout = lazy(() => import('./pages/account/layout/AccountLayout'));
const ProfileTab = lazy(() => import('./pages/account/ProfileTab'));
const OrdersTab = lazy(() => import('./pages/account/OrdersTab'));
const LibraryTab = lazy(() => import('./pages/account/LibraryTab'));
const HistoryTab = lazy(() => import('./pages/account/HistoryTab'));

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

      {/* Content Spacer for Fixed Nav */}
      <div className="h-16 md:h-20"></div>

      <div className="flex-grow">
        <Suspense fallback={<div className="h-screen flex items-center justify-center text-naaya-terracotta">Chargement...</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/boutique" element={<ShopPage />} />
            <Route path="/produit/:slug" element={<ProductPage />} />

            {/* --- BLOG ROUTES --- */}
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />

            {/* --- LEGAL PAGES ROUTES (Static) --- */}
            <Route path="/conditions-generales-utilisation" element={<TermsOfServicePage />} />
            <Route path="/cgu" element={<TermsOfServicePage />} /> {/* Alias court */}

            <Route path="/gestion-des-cookies" element={<CookiesPage />} />
            <Route path="/cookies" element={<CookiesPage />} /> {/* Alias court */}

            <Route path="/mentions-legales" element={<LegalMentionsPage />} />

            <Route path="/politique-de-confidentialite" element={<PrivacyPage />} />

            {/* --- ROUTES AUTHENTIFICATION (Draft) --- */}
            <Route path="/connexion" element={<LoginPage />} />
            <Route path="/inscription" element={<RegisterPage />} />

            {/* --- ROUTES OFFRES (Draft) --- */}
            <Route path="/offres" element={<OffersPage />} />

            {/* --- ROUTE SUCCÈS ACHAT (Post-Checkout) --- */}
            <Route path="/commande-succes" element={<PurchaseSuccessPage />} />

            {/* --- ROUTE UNIVERS (Draft) --- */}
            <Route path="/univers-naaya" element={<NaayaUniversePage />} />

            {/* --- ROUTES COMPTE CLIENT (Private/Draft) --- */}
            <Route path="/compte" element={<AccountLayout />}>
              <Route index element={<ProfileTab />} />
              <Route path="commandes" element={<OrdersTab />} />
              <Route path="bibliotheque" element={<LibraryTab />} />
              <Route path="historique" element={<HistoryTab />} />
            </Route>

          </Routes>
        </Suspense>
      </div>

      <Suspense fallback={<div className="h-20 bg-naaya-green" />}>
        <Footer />
      </Suspense>
    </main>
  );
};

export default App;
