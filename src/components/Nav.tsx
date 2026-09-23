"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const Nav: React.FC = () => {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Kiosk Mode: Masquer Nav sur certaines routes spécifiques (feedback, quiz, jeu-concours)
    if (pathname?.includes('/feedback') || pathname?.includes('/quiz') || pathname?.includes('/jeu-concours')) {
        return null;
    }

    const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        // Si nous sommes sur la page d'accueil, scroll fluide vers la section
        if (pathname === '/') {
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
        { label: "Professionnels", href: "/professionnels" },
        { label: "Blog", href: "/blog/" },
        { label: "Contact", href: "/contact/" },
    ];

    return (
        <nav className="fixed top-0 w-full z-50 bg-naaya-cream/95 backdrop-blur-md border-b border-naaya-dark/5 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-4">
                {/* Logo */}
                <Link
                    href="/"
                    className="flex items-center cursor-pointer py-1"
                    onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        setMobileMenuOpen(false);
                    }}
                >
                    <Image
                        src="/assets/logo-naaya.webp"
                        alt="Logo naaya"
                        width={140}
                        height={45}
                        className="h-8 md:h-11 w-auto object-contain"
                        priority
                    />
                </Link>

                {/* Liens Desktop */}
                <div className="hidden md:flex items-center gap-8 font-heading">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`transition-colors font-bold text-base hover:text-naaya-terracotta ${
                                    isActive ? 'text-naaya-terracotta' : 'text-naaya-dark'
                                }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </div>

                {/* Bouton CTA Desktop & Bouton Hamburger Mobile */}
                <div className="flex items-center gap-3 font-heading">
                    <a
                        href="/#newsletter"
                        onClick={(e) => handleScroll(e, 'newsletter')}
                        className="px-4 py-2 md:px-6 md:py-2.5 bg-naaya-green text-naaya-cream rounded-full font-bold text-xs md:text-sm hover:bg-naaya-green/90 transition-all shadow-sm hover:shadow-md font-heading"
                    >
                        Pré-commander
                    </a>

                    {/* Bouton Menu Mobile */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden p-2 text-naaya-dark hover:text-naaya-terracotta focus:outline-none"
                        aria-label="Ouvrir le menu de navigation"
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Tiroir Menu Mobile */}
            {mobileMenuOpen && (
                <div className="md:hidden bg-naaya-cream border-b border-naaya-dark/10 px-6 py-6 animate-in slide-in-from-top-4 duration-300 shadow-xl">
                    <div className="flex flex-col gap-4 font-heading">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`text-lg font-bold py-2 border-b border-naaya-dark/5 hover:text-naaya-terracotta transition-colors ${
                                    pathname === link.href ? 'text-naaya-terracotta' : 'text-naaya-dark'
                                }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                        <a
                            href="/#newsletter"
                            onClick={(e) => handleScroll(e, 'newsletter')}
                            className="mt-2 text-center py-3 bg-naaya-terracotta text-white rounded-xl font-bold text-base shadow-md font-heading"
                        >
                            Pré-commander la boîte
                        </a>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Nav;
