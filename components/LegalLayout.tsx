import React from 'react';
import { Link } from 'react-router-dom';

interface LegalLayoutProps {
    title: string;
    children: React.ReactNode;
    lastUpdated?: string;
}

const LegalLayout: React.FC<LegalLayoutProps> = ({ title, children, lastUpdated }) => {
    return (
        <div className="min-h-screen bg-white">
            {/* HERO SECTION - Style unifié avec NaayaUniversePage */}
            <div className="bg-naaya-dark text-naaya-cream py-20 pt-32 md:py-32 px-4 text-center relative overflow-hidden">
                {/* Shapes décoratifs (comme sur l'Univers) */}
                <div className="absolute top-0 left-0 w-64 h-64 bg-naaya-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-80 h-80 bg-naaya-green rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-x-1/2 translate-y-1/2"></div>

                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-3xl md:text-5xl font-extrabold font-heading text-naaya-cream mb-6 tracking-tight">
                        {title}
                    </h1>
                    {lastUpdated && (
                        <p className="text-sm md:text-base font-medium opacity-60 uppercase tracking-widest font-heading">
                            Dernière mise à jour : {lastUpdated}
                        </p>
                    )}
                </div>
            </div>

            {/* CONTENU SECTION */}
            <div className="py-16 md:py-24 px-4 md:px-6">
                <div className="max-w-4xl mx-auto font-sans">
                    {/* Utilisation de sélecteurs arbitraires [&_tag] pour forcer le style sur le contenu injecté */}
                    <div className="text-naaya-dark/80 text-justify
                        [&_h2]:naaya-h2-standard [&_h2]:mt-16 [&_h2]:md:mt-20
                        [&_h3]:text-xl [&_h3]:md:text-2xl [&_h3]:font-bold [&_h3]:font-heading [&_h3]:text-naaya-dark [&_h3]:mb-4 [&_h3]:mt-10
                        [&_h4]:text-lg [&_h4]:font-bold [&_h4]:font-heading [&_h4]:text-naaya-dark [&_h4]:mb-3 [&_h4]:mt-6
                        [&_p]:naaya-p-standard [&_p]:mb-6
                        [&_a]:text-naaya-terracotta [&_a]:font-bold hover:[&_a]:underline
                        [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-6 [&_ul]:mt-4
                        [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-6 [&_ol]:mt-4
                        [&_li]:naaya-p-standard [&_li]:mb-2
                        [&_strong]:font-bold [&_strong]:text-naaya-dark">
                        {children}
                    </div>

                    {/* Footer du document */}
                    <div className="mt-20 pt-12 border-t border-naaya-cream flex flex-col items-center gap-6">
                        <Link
                            to="/"
                            className="px-8 py-3 bg-naaya-cream text-naaya-dark font-bold rounded-full hover:bg-naaya-terracotta hover:text-white transition-all shadow-sm font-heading"
                        >
                            Retour à l'accueil
                        </Link>
                        <p className="text-xs text-naaya-dark/40 font-sans">Document officiel de naaya SAS</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LegalLayout;
