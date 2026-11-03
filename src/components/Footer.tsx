"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

const Footer: React.FC = () => {
    const pathname = usePathname();

    // Kiosk Mode: Hide Footer on specific routes (feedback, quiz, jeu-concours)
    if (pathname?.includes('/feedback') || pathname?.includes('/quiz') || pathname?.includes('/jeu-concours')) {
        return null;
    }

    const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Année en cours dynamique pour le copyright (ex: 2026)
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-naaya-cream pt-16 pb-8 border-t border-naaya-dark/10 mt-auto font-sans">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-16">
                    {/* Colonne 1 : Logo & Description */}
                    <div className="col-span-1 flex flex-col items-start gap-4">
                        <div className="flex flex-col select-none items-start">
                            <Image
                                src="/assets/logo-naaya.webp"
                                alt="Logo naaya"
                                width={160}
                                height={50}
                                className="h-10 md:h-12 w-auto object-contain"
                            />
                            <span className="text-[0.65rem] uppercase tracking-[0.2em] text-naaya-terracotta font-bold mt-1.5 font-heading">des histoires qui te ressemblent</span>
                        </div>
                        <p className="text-sm leading-relaxed text-naaya-dark/80 mt-2 max-w-xs font-medium">
                            Des histoires du monde sans écran pour vos enfants. Reconnectez-les à leurs racines culturelles.
                        </p>
                    </div>

                    <div className="col-span-1 pt-1">
                        <h3 className="font-heading font-bold text-lg text-naaya-dark mb-6">Navigation</h3>
                        <ul className="space-y-3">
                            <li><Link href="/boutique/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Boutique</Link></li>
                            <li><Link href="/notre-histoire/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Notre histoire</Link></li>
                            <li><Link href="/notre-mission/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Notre mission</Link></li>
                            <li><Link href="/blog/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Le journal / blog</Link></li>
                            <li><Link href="/faq/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">FAQ & aide</Link></li>
                            <li><Link href="/partenaires/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Partenaires</Link></li>
                            <li><Link href="/professionnels" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Espace collectivités &amp; pros</Link></li>
                            <li><Link href="/contact/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Contact</Link></li>
                        </ul>
                    </div>

                    {/* Colonne 3 : Liens Légaux */}
                    <div className="col-span-1 pt-1">
                        <h3 className="font-heading font-bold text-lg text-naaya-dark mb-6">Légal</h3>
                        <ul className="space-y-3">
                            <li><Link href="/cgv/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Conditions générales de vente</Link></li>
                            <li><Link href="/conditions-generales-utilisation/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Conditions d’utilisation</Link></li>
                            <li><Link href="/politique-de-confidentialite/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Politique de confidentialité</Link></li>
                            <li><Link href="/mentions-legales/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Mentions légales</Link></li>
                            <li><Link href="/gestion-des-cookies/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Cookies</Link></li>
                        </ul>
                    </div>

                    {/* Colonne 4 : Contact & Newsletter */}
                    <div className="col-span-1 pt-1">
                        <h3 className="font-heading font-bold text-lg text-naaya-dark mb-6">Contact</h3>
                        <ul className="space-y-3 mb-8">
                            <li>
                                <a href="mailto:contact@my-naaya.com" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium block">
                                    contact@my-naaya.com
                                </a>
                            </li>
                            <li className="text-naaya-dark font-medium">Amiens, FRANCE</li>
                        </ul>
                        <a
                            href="#newsletter"
                            onClick={(e) => handleScroll(e, 'newsletter')}
                            className="inline-flex items-center px-6 py-3 bg-naaya-terracotta text-white font-bold rounded-full hover:bg-naaya-terracotta-dark transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm font-heading"
                        >
                            Newsletter
                        </a>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-naaya-dark/10 text-left md:text-center">
                    <p className="text-sm text-naaya-dark/60 font-medium">
                        © {currentYear} my-naaya. Tous droits réservés. Conçu avec <span className="text-red-500 mx-1">❤️</span> pour les enfants du monde.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
