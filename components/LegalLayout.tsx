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
                    <h1 className="text-4xl md:text-6xl font-bold font-sans mb-6 tracking-tight">
                        {title}
                    </h1>
                    {lastUpdated && (
                        <p className="text-sm md:text-base font-medium opacity-60 uppercase tracking-widest font-sans">
                            Dernière mise à jour : {lastUpdated}
                        </p>
                    )}
                </div>
            </div>

            {/* CONTENU SECTION */}
            <div className="py-16 md:py-24 px-4 md:px-6">
                <div className="max-w-4xl mx-auto font-body">
                    <div className="prose prose-lg prose-naaya max-w-none text-naaya-dark/80 text-justify
                        prose-headings:font-sans prose-headings:text-naaya-dark
                        prose-h2:font-extrabold prose-h2:text-2xl prose-h2:mt-16 prose-h2:mb-6 prose-h2:text-left
                        prose-h3:font-bold prose-h3:text-xl prose-h3:mt-10 prose-h3:mb-4 prose-h3:text-left
                        prose-h4:font-semibold prose-h4:text-lg prose-h4:mt-8 prose-h4:mb-3 prose-h4:text-left
                        prose-p:leading-relaxed prose-p:mb-6 prose-p:text-[16px] prose-p:leading-[1.5rem] md:prose-p:text-[18px] md:prose-p:leading-[1.5rem]
                        prose-a:text-naaya-terracotta prose-a:font-medium hover:prose-a:underline
                        prose-ul:list-disc prose-ul:pl-6 prose-ul:mb-6 prose-ul:mt-4
                        prose-ol:list-decimal prose-ol:pl-6 prose-ol:mb-6 prose-ol:mt-4
                        prose-li:mb-3 prose-li:text-base md:prose-li:text-lg prose-li:leading-relaxed
                        prose-strong:font-bold prose-strong:text-naaya-dark">
                        {children}
                    </div>

                    {/* Footer du document */}
                    <div className="mt-20 pt-12 border-t border-naaya-cream flex flex-col items-center gap-6">
                        <Link
                            to="/"
                            className="px-8 py-3 bg-naaya-cream text-naaya-dark font-bold rounded-full hover:bg-naaya-terracotta hover:text-white transition-all shadow-sm font-sans"
                        >
                            Retour à l'accueil
                        </Link>
                        <p className="text-xs text-naaya-dark/40 font-body">Document officiel de naaya SAS</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LegalLayout;
