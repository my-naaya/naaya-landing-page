import React from 'react';
import { Link } from 'react-router-dom';

interface LegalLayoutProps {
    title: string;
    children: React.ReactNode;
    lastUpdated?: string;
}

const LegalLayout: React.FC<LegalLayoutProps> = ({ title, children, lastUpdated }) => {
    return (
        <div className="min-h-screen bg-naaya-cream/20 pt-24 pb-20 px-4 md:px-6">
            <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm border border-naaya-cream overflow-hidden">
                {/* Header du document */}
                <div className="bg-naaya-terracotta/5 p-8 md:p-12 border-b border-naaya-cream/50 text-center">
                    <h1 className="text-3xl md:text-4xl font-bold font-sans text-naaya-dark mb-4">{title}</h1>
                    {lastUpdated && (
                        <p className="text-sm text-naaya-dark/60 font-medium uppercase tracking-widest">
                            Dernière mise à jour : {lastUpdated}
                        </p>
                    )}
                </div>

                {/* Contenu */}
                <div className="p-8 md:p-12 font-body">
                    <div className="prose prose-naaya max-w-none text-naaya-dark/80 text-justify
                        prose-headings:font-sans prose-headings:font-bold prose-headings:text-naaya-dark prose-headings:mt-8 prose-headings:mb-4
                        prose-p:leading-relaxed prose-p:mb-4
                        prose-a:text-naaya-terracotta prose-a:font-medium hover:prose-a:underline
                        prose-ul:list-disc prose-ul:pl-5 prose-ul:mb-4
                        prose-ol:list-decimal prose-ol:pl-5 prose-ol:mb-4
                        prose-li:mb-2">
                        {children}
                    </div>

                    {/* Footer du document */}
                    <div className="mt-12 pt-8 border-t border-naaya-cream flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-naaya-dark/60">
                        <Link to="/" className="hover:text-naaya-terracotta transition-colors">
                            ← Retour à l'accueil
                        </Link>
                        <p>Document officiel de naaya SAS</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LegalLayout;
