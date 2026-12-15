"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
import { usePathname } from 'next/navigation';

const Footer: React.FC = () => {
    const pathname = usePathname();

    // Kiosk Mode : Hide Footer on specific routes (feedback, quiz, jeu-concours)
    if (pathname?.includes('/feedback') || pathname?.includes('/quiz') || pathname?.includes('/jeu-concours')) {
        return null;
    }

    // Détection du mode "Tunnel Ulule"
    const isUluleCampaign = pathname?.startsWith('/campagne-ulule');

    const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Année en cours dynamique pour le copyright
    const currentYear = new Date().getFullYear();

    // =========================================================================
    // RENDU 1 : FOOTER TUNNEL ULULE (Réassurance légale & Contact uniquement)
    // =========================================================================
    if (isUluleCampaign) {
        return (
            <footer className="bg-naaya-cream pt-16 pb-8 border-t border-naaya-dark/10 mt-auto font-body">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 mb-14">
                        {/* Colonne 1 : Identité & Confiance Ulule */}
                        <div className="flex flex-col items-start gap-4">
                            <div className="flex flex-col select-none items-start">
                                <Image
                                    src="/assets/logo-naaya.webp"
                                    alt="Logo naaya"
                                    width={160}
                                    height={50}
                                    className="h-10 md:h-12 w-auto object-contain"
                                />
                                <span className="text-[0.65rem] uppercase tracking-[0.2em] text-naaya-terracotta-dark font-bold mt-1.5 font-heading">
                                    des histoires qui te ressemblent
                                </span>
                            </div>
                            <p className="text-sm leading-relaxed text-naaya-dark/80 mt-2 max-w-sm font-medium">
                                naaya est une boîte à histoires audio sans écran, multiculturelle et éco-conçue en France. Soutenez notre campagne officielle sur Ulule.
                            </p>
                        </div>

                        {/* Colonne 2 : Liens Légaux (Ouverture sécurisée dans un nouvel onglet) */}
                        <div className="pt-1">
                            <h3 className="font-heading font-bold text-lg text-naaya-dark mb-4">Informations légales</h3>
                            <ul className="space-y-3">
                                <li>
                                    <Link
                                        href="/cgv/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                    >
                                        <span>Conditions générales de vente</span>
                                        <span className="text-xs text-naaya-dark/40" title="S'ouvre dans un nouvel onglet">↗</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/conditions-generales-utilisation/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                    >
                                        <span>Conditions d’utilisation</span>
                                        <span className="text-xs text-naaya-dark/40" title="S'ouvre dans un nouvel onglet">↗</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/politique-de-confidentialite/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                    >
                                        <span>Politique de confidentialité</span>
                                        <span className="text-xs text-naaya-dark/40" title="S'ouvre dans un nouvel onglet">↗</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/mentions-legales/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                    >
                                        <span>Mentions légales</span>
                                        <span className="text-xs text-naaya-dark/40" title="S'ouvre dans un nouvel onglet">↗</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/gestion-des-cookies/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                    >
                                        <span>Cookies</span>
                                        <span className="text-xs text-naaya-dark/40" title="S'ouvre dans un nouvel onglet">↗</span>
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Colonne 3 : Contact & Soutien du projet */}
                        <div className="pt-1">
                            <h3 className="font-heading font-bold text-lg text-naaya-dark mb-4">Contact & Assistance</h3>
                            <ul className="space-y-3 mb-6">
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
                                className={`${HAND_DRAWN_CTA_BASE} px-6 py-3 bg-naaya-terracotta text-white font-bold hover:bg-naaya-terracotta-dark text-sm font-heading`}
                            >
                                <HandDrawnPillOutline />
                                <span className="relative z-10">Soutenir le projet</span>
                            </a>
                        </div>
                    </div>

                    {/* Bottom Bar */}
                    <div className="pt-8 border-t border-naaya-border text-left md:text-center">
                        <p className="text-sm text-naaya-muted font-medium">
                            © {currentYear} my-naaya. Tous droits réservés. Conçu avec <span className="text-naaya-terracotta mx-1">❤️</span> pour les enfants du monde.
                        </p>
                    </div>
                </div>
            </footer>
        );
    }

    // =========================================================================
    // RENDU 2 : FOOTER STANDARD DU SITE NAAYA
    // =========================================================================
    return (
        <footer className="bg-naaya-cream pt-16 pb-8 border-t border-naaya-dark/10 mt-auto font-body">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-16">
                    {/* Colonne 1 : Logo & Description */}
                    <div className="col-span-1 flex flex-col items-start gap-4">
                        <div className="flex flex-col select-none items-start">
                            <Image
                                src="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Charte%20graphique%2Flogo-naaya-gris.webp?alt=media&token=900fcb84-b529-423e-bbf0-7ddc39681a02"
                                alt="Logo naaya"
                                width={160}
                                height={50}
                                className="h-10 md:h-12 w-auto object-contain"
                            />
                            <span className="text-[0.65rem] uppercase tracking-[0.2em] text-naaya-terracotta-dark font-bold mt-1.5 font-heading">
                                des histoires qui te ressemblent
                            </span>
                        </div>
                        <p className="text-sm leading-relaxed text-naaya-dark/80 mt-2 max-w-xs font-medium">
                            Des histoires du monde sans écran pour vos enfants. Reconnectez-les à leurs racines culturelles.
                        </p>
                    </div>

                    {/* Colonne 2 : Navigation standard */}
                    <div className="col-span-1 pt-1">
                        <h3 className="font-heading font-bold text-lg text-naaya-dark mb-6">Navigation</h3>
                        <ul className="space-y-3">
                            <li><Link href="/boutique/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Boutique</Link></li>
                            <li><Link href="/notre-histoire/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Notre histoire</Link></li>
                            <li><Link href="/notre-mission/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Notre mission</Link></li>
                            <li><Link href="/blog/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Le journal / blog</Link></li>
                            <li><Link href="/faq/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">FAQ & aide</Link></li>
                            <li><Link href="/partenaires/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Partenaires</Link></li>
                            <li><Link href="/professionnels/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Espace collectivités &amp; pros</Link></li>
                            <li><Link href="/contact/" className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium">Contact</Link></li>
                        </ul>
                    </div>

                    {/* Colonne 3 : Liens Légaux (Sécurisés avec target="_blank") */}
                    <div className="col-span-1 pt-1">
                        <h3 className="font-heading font-bold text-lg text-naaya-dark mb-6">Légal</h3>
                        <ul className="space-y-3">
                            <li>
                                <Link
                                    href="/cgv/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                >
                                    <span>Conditions générales de vente</span>
                                    <span className="text-xs text-naaya-dark/40">↗</span>
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/conditions-generales-utilisation/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                >
                                    <span>Conditions d’utilisation</span>
                                    <span className="text-xs text-naaya-dark/40">↗</span>
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/politique-de-confidentialite/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                >
                                    <span>Politique de confidentialité</span>
                                    <span className="text-xs text-naaya-dark/40">↗</span>
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/mentions-legales/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                >
                                    <span>Mentions légales</span>
                                    <span className="text-xs text-naaya-dark/40">↗</span>
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/gestion-des-cookies/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-naaya-dark hover:text-naaya-terracotta transition-colors font-medium inline-flex items-center gap-1.5"
                                >
                                    <span>Cookies</span>
                                    <span className="text-xs text-naaya-dark/40">↗</span>
                                </Link>
                            </li>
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
                        <Link
                            href="/blog#newsletter"
                            className={`${HAND_DRAWN_CTA_BASE} px-6 py-3 bg-naaya-terracotta text-white font-bold hover:bg-naaya-terracotta-dark text-sm font-heading`}
                        >
                            <HandDrawnPillOutline />
                            <span className="relative z-10">Newsletter</span>
                        </Link>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-naaya-border text-left md:text-center">
                    <p className="text-sm text-naaya-muted font-medium">
                        © {currentYear} my-naaya. Tous droits réservés. Conçu avec <span className="text-naaya-terracotta mx-1">❤️</span> pour les enfants du monde.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
