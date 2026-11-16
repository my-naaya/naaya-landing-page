import React from 'react';
import Link from 'next/link';
import { IconSparkles } from '@/components/Icons';

// ==========================================================
// BlogHero - Direction A « Le Carnet des Veillées »
// Hub SEO naaya : H1 ciblé, intro éditoriale & maillage vers /boutique/
// ==========================================================

const BlogHero: React.FC = () => {
    return (
        <section className="relative pt-10 md:pt-16 pb-12 md:pb-16 px-6 sm:px-8 text-center overflow-hidden bg-naaya-cream">
            {/* Texture de fond discrète à petits points terracotta */}
            <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                    backgroundImage: 'radial-gradient(#e94e16 1.2px, transparent 1.2px)',
                    backgroundSize: '28px 28px',
                }}
            />

            {/* Éléments décoratifs légers */}
            <div className="absolute top-10 left-6 md:left-1/6 opacity-25 -rotate-12 pointer-events-none">
                <IconSparkles className="w-8 h-8 md:w-10 md:h-10 text-naaya-terracotta" />
            </div>
            <div className="absolute top-14 right-6 md:right-1/6 opacity-25 rotate-12 pointer-events-none">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-naaya-terracotta" />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto">
                {/* Badge d'en-tête thématique */}
                <div className="inline-flex items-center gap-2 mb-6 rounded-full bg-naaya-terracotta/10 text-naaya-terracotta px-4 py-1.5 text-xs sm:text-sm font-bold font-quicksand">
                    <span>✨</span>
                    <span>Le carnet des veillées naaya</span>
                </div>

                {/* H1 unique et optimisé SEO */}
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-naaya-dark mb-6 tracking-tight font-quicksand leading-tight">
                    {"Blog histoires du soir et vie sans écran : l'éveil par l'imaginaire"}
                </h1>

                {/* Introduction éditoriale en 3 phrases avec lien interne stratégique vers /boutique/ */}
                <p className="text-base sm:text-lg md:text-xl text-naaya-dark/80 font-normal leading-relaxed max-w-3xl mx-auto font-quicksand">
                    Ralentir le rythme, fermer les yeux et laisser les mots tisser des mondes imaginaires : voilà le secret des soirées apaisées. Retrouvez ici nos conseils pour éloigner doucement les enfants des écrans, créer un rituel du coucher serein et faire voyager leur curiosité à travers les cultures. Pour prolonger ces voyages sonores en famille, découvrez notre{' '}
                    <Link
                        href="/boutique/"
                        className="font-bold text-naaya-terracotta underline decoration-naaya-terracotta/40 underline-offset-4 hover:decoration-naaya-terracotta transition-colors"
                    >
                        boîte à histoires audio sans écran
                    </Link>
                    .
                </p>

                {/* Séparateur artisanal naaya */}
                <div className="mt-8 flex justify-center items-center gap-2">
                    <div className="h-1 w-16 sm:w-24 bg-naaya-terracotta/30 rounded-full" />
                    <div className="h-1.5 w-3 bg-naaya-terracotta rounded-full" />
                    <div className="h-1 w-16 sm:w-24 bg-naaya-terracotta/30 rounded-full" />
                </div>
            </div>
        </section>
    );
};

export default BlogHero;
