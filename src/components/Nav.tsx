"use client";

import React from 'react';
import Link from 'next/link';

const Nav: React.FC = () => {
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
        <nav className="fixed top-0 w-full z-50 bg-naaya-cream/90 backdrop-blur-md border-b border-naaya-dark/5 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
                <Link
                    href="/"
                    className="text-2xl md:text-3xl font-bold text-naaya-terracotta tracking-tight cursor-pointer font-heading"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                >
                    naaya
                </Link>

                <div className="hidden md:flex space-x-8 items-center font-heading">
                    <Link href="/histoire" className="text-naaya-dark/80 hover:text-naaya-terracotta font-medium transition-colors">
                        L'Histoire
                    </Link>
                    <Link href="/boutique" className="text-naaya-dark/80 hover:text-naaya-terracotta font-medium transition-colors">
                        Boutique
                    </Link>
                    <Link href="/a-propos" className="text-naaya-dark/80 hover:text-naaya-terracotta font-medium transition-colors">
                        À propos
                    </Link>
                </div>

                <div className="flex items-center gap-4 font-heading">
                    <a
                        href="/#newsletter"
                        onClick={(e) => handleScroll(e, 'newsletter')}
                        className="px-4 py-2 md:px-6 md:py-2 bg-naaya-dark text-naaya-cream rounded-full font-bold text-xs md:text-sm hover:bg-naaya-dark/90 transition-colors shadow-md font-heading"
                    >
                        Pré-commander
                    </a>
                </div>
            </div>
        </nav>
    );
};

export default Nav;
