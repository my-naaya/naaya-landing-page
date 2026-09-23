import React from 'react';
import { IconSparkles } from '@/components/Icons';

const BlogHero: React.FC = () => {
    return (
        <section className="relative pt-8 md:pt-12 pb-12 md:pb-16 text-left md:text-center px-6 md:px-4 overflow-hidden bg-naaya-cream">
            {/* Background Texture (Simulated) */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
                backgroundImage: 'radial-gradient(#E94E16 1px, transparent 1px)',
                backgroundSize: '32px 32px'
            }}></div>

            {/* Decorative Elements */}
            <div className="absolute top-8 left-4 md:left-1/4 opacity-20 transform -rotate-12 pointer-events-none">
                <IconSparkles className="w-10 h-10 text-naaya-terracotta" />
            </div>
            <div className="absolute top-12 right-4 md:right-1/4 opacity-20 transform rotate-12 pointer-events-none">
                <div className="w-10 h-10 rounded-full border-4 border-naaya-terracotta"></div>
            </div>

            <div className="relative z-10 max-w-3xl mx-auto">
                <div className="inline-flex items-center justify-start md:justify-center mb-6 rounded-full bg-naaya-terracotta/10 text-naaya-terracotta px-4 py-1.5 text-sm font-medium font-heading">
                    <span className="mr-2">✨</span> Histoires & inspirations
                </div>
                <h1 className="text-5xl md:text-7xl font-bold text-naaya-dark mb-6 tracking-tight font-heading">
                    Le Journal de naaya
                </h1>
                <p className="text-xl md:text-2xl text-naaya-dark/70 font-light max-w-2xl mx-auto italic font-sans">
                    "Explorez, apprenez et grandissez avec nous au fil des pages."
                </p>
                <div className="mt-8 flex justify-start md:justify-center gap-2">
                    <div className="h-1 w-24 bg-naaya-terracotta/30 rounded-full"></div>
                    <div className="h-1 w-4 bg-naaya-terracotta rounded-full"></div>
                    <div className="h-1 w-24 bg-naaya-terracotta/30 rounded-full"></div>
                </div>
            </div>
        </section>
    );
};

export default BlogHero;
