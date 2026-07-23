"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

const Nav: React.FC = () => {
    const pathname = usePathname();

    // Kiosk Mode: Hide Nav on specific routes (feedback, quiz, jeu-concours)
    if (pathname?.includes('/feedback') || pathname?.includes('/quiz') || pathname?.includes('/jeu-concours')) {
        return null;
    }

    const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        // If we are on the home page, scroll normally
        if (pathname === '/') {
            e.preventDefault();
            const element = document.getElementById(id);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    return (
        <nav className="fixed top-0 w-full z-50 bg-naaya-cream/90 backdrop-blur-md border-b border-naaya-dark/5 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-6 h-16 md:h-20 flex items-center justify-start md:justify-between gap-4">
                <Link
                    href="/"
                    className="flex items-center cursor-pointer py-1"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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

                <div className="hidden md:flex items-center gap-8 font-heading">
                    <Link href="/boutique/" className="hidden text-naaya-dark hover:text-naaya-terracotta transition-colors font-bold text-lg">Boutique</Link>
                </div>



                <div className="flex items-center gap-4 font-heading">
                    <a
                        href="/#newsletter"
                        onClick={(e) => handleScroll(e, 'newsletter')}
                        className="px-4 py-2 md:px-6 md:py-2 bg-naaya-green text-naaya-cream rounded-full font-bold text-xs md:text-sm hover:bg-naaya-green/90 transition-colors shadow-md font-heading"
                    >
                        Pré-commander
                    </a>
                </div>
            </div>
        </nav>
    );
};

export default Nav;
