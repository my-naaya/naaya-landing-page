"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, ShoppingBag, Sparkles } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

const Nav: React.FC = () => {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { totalItems } = useCart();

    // Kiosk Mode : Masquer Nav sur certaines routes spécifiques (feedback, quiz, jeu-concours)
    if (pathname?.includes('/feedback') || pathname?.includes('/quiz') || pathname?.includes('/jeu-concours')) {
        return null;
    }

    // Détection du mode "Tunnel Ulule"
    const isUluleCampaign = pathname?.startsWith('/campagne-ulule');

    const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        // Scroll fluide vers l'ancre demandée
        if (pathname === '/' || isUluleCampaign) {
            e.preventDefault();
            const element = document.getElementById(id);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
        setMobileMenuOpen(false);
    };

    const navLinks = [
        { label: "Boutique", href: "/boutique/" },
        { label: "Notre histoire", href: "/notre-histoire/" },
        { label: "Blog", href: "/blog/" },
        { label: "Contact", href: "/contact/" },
    ];

    // =========================================================================
    // RENDU 1 : HEADER TUNNEL ULULE (Zéro distraction, focus 100% conversion)
    // =========================================================================
    if (isUluleCampaign) {
        return (
            <nav className="fixed top-0 w-full z-50 bg-naaya-cream/95 backdrop-blur-md border-b border-naaya-dark/5 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-3">
                    {/* Logo naaya (Clic = retour haut de page de la campagne) */}
                    <Link
                        href="/campagne-ulule/"
                        className="flex items-center cursor-pointer py-1 flex-shrink-0"
                        onClick={(e) => {
                            e.preventDefault();
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        aria-label="Retour en haut de la page naaya"
                    >
                        <Image
                            src="/assets/logo-naaya.webp"
                            alt="Logo naaya"
                            width={130}
                            height={40}
                            className="h-7 sm:h-8 md:h-11 w-auto object-contain"
                            priority
                        />
                    </Link>

                    {/* Unique Call-to-Action (Desktop & Mobile) vers l'offre Early Birds */}
                    <a
                        href="#newsletter"
                        onClick={(e) => handleScroll(e, 'newsletter')}
                        className={`${HAND_DRAWN_CTA_BASE} gap-2 px-4 py-2 sm:px-6 sm:py-2.5 bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white font-bold text-xs sm:text-sm font-heading whitespace-nowrap`}
                        aria-label="Soutenir le projet sur Ulule"
                    >
                        <HandDrawnPillOutline />
                        <span className="relative z-10">Soutenir le projet</span>
                        <Sparkles className="relative z-10 w-3.5 h-3.5 text-naaya-yellow hidden sm:inline-block" />
                    </a>
                </div>
            </nav>
        );
    }

    // =========================================================================
    // RENDU 2 : HEADER STANDARD DU SITE NAAYA
    // =========================================================================
    return (
        <nav className="fixed top-0 w-full z-50 bg-naaya-cream/95 backdrop-blur-md border-b border-naaya-dark/5 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4">
                {/* Logo */}
                <Link
                    href="/"
                    className="flex items-center cursor-pointer py-1 flex-shrink-0"
                    onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        setMobileMenuOpen(false);
                    }}
                >
                    <Image
                        src="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Charte%20graphique%2Flogo-naaya-gris.webp?alt=media&token=900fcb84-b529-423e-bbf0-7ddc39681a02"
                        alt="Logo naaya"
                        width={130}
                        height={40}
                        className="h-7 sm:h-8 md:h-11 w-auto object-contain"
                        priority
                    />
                </Link>

                {/* Liens Desktop */}
                <div className="hidden md:flex items-center gap-10 lg:gap-14 xl:gap-20 font-heading">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`transition-colors font-normal text-base hover:text-naaya-terracotta ${
                                    isActive ? 'text-naaya-terracotta' : 'text-naaya-dark'
                                }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </div>

                {/* Boutons d'action (Panier + CTA + Burger) */}
                <div className="flex items-center gap-1 sm:gap-3 font-heading">
                    {/* Bouton Accès Panier avec Badge dynamique (Cible tactile 48x48px) */}
                    <Link
                        href="/panier/"
                        className="relative min-w-[48px] min-h-[48px] flex items-center justify-center text-naaya-dark hover:text-naaya-terracotta transition-colors rounded-full"
                        aria-label={`Accéder à votre panier (${totalItems} article${totalItems > 1 ? 's' : ''})`}
                    >
                        <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
                        {totalItems > 0 && (
                            <span className="absolute top-1.5 right-1.5 bg-naaya-terracotta text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-scale-in">
                                {totalItems}
                            </span>
                        )}
                    </Link>

                    {/* Bouton CTA Desktop/Tablet */}
                    <Link
                        href="/#reservation"
                        onClick={(e) => handleScroll(e, 'reservation')}
                        className={`hidden sm:inline-flex ${HAND_DRAWN_CTA_BASE} px-4 py-2 md:px-6 md:py-2.5 bg-naaya-terracotta text-white font-bold text-xs md:text-sm hover:bg-naaya-terracotta-dark font-heading min-h-[40px]`}
                    >
                        <HandDrawnPillOutline />
                        <span className="relative z-10">Pré-commander</span>
                    </Link>

                    {/* Bouton Menu Mobile (Cible tactile 48x48px) */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden min-w-[48px] min-h-[48px] flex items-center justify-center text-naaya-dark hover:text-naaya-terracotta focus:outline-none rounded-full"
                        aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu de navigation"}
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Tiroir Menu Mobile */}
            {mobileMenuOpen && (
                <div className="md:hidden bg-naaya-cream border-b border-naaya-dark/10 px-6 py-6 animate-in slide-in-from-top-4 duration-300 shadow-xl">
                    <div className="flex flex-col gap-3 font-heading">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`text-lg font-normal py-3 border-b border-naaya-dark/5 hover:text-naaya-terracotta transition-colors min-h-[48px] flex items-center ${
                                    pathname === link.href ? 'text-naaya-terracotta' : 'text-naaya-dark'
                                }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <Link
                            href="/panier"
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-lg font-normal py-3 border-b border-naaya-dark/5 text-naaya-dark hover:text-naaya-terracotta transition-colors min-h-[48px] flex items-center justify-between"
                        >
                            <span>Mon Panier</span>
                            {totalItems > 0 && (
                                <span className="bg-naaya-terracotta text-white text-xs px-2.5 py-1 rounded-full font-bold">
                                    {totalItems}
                                </span>
                            )}
                        </Link>
                        <Link
                            href="/#reservation"
                            onClick={(e) => handleScroll(e, 'reservation')}
                            className={`mt-3 text-center py-4 bg-naaya-terracotta text-white font-bold text-base font-heading min-h-[48px] ${HAND_DRAWN_CTA_BASE}`}
                        >
                            <HandDrawnPillOutline />
                            <span className="relative z-10">Pré-commander la boîte</span>
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Nav;
