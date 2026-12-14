

import React from 'react';
import Link from 'next/link';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
import Image from 'next/image';
// Remplacement des Material Icons par Lucide React
import { Quote, Leaf, Radio, BookOpen, Sprout } from 'lucide-react';

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Notre Histoire : De la Transmission à l’Héritage | naaya',
    description: "Plongez dans l'origine de naaya. Découvrez le parcours de Christopher et Swen, deux pères passionnés par la transmission culturelle et la diversité.",
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: "/notre-histoire/",
    }
};

export default function NotreHistoirePage() {
    return (
        <div className="bg-naaya-cream text-naaya-dark antialiased">
            {/* 
               Note: Header et Footer sont gérés par le layout global (src/app/layout.tsx).
               Seul le contenu du <main> est intégré ici.
            */}

            <section className="min-h-[60vh] flex flex-col items-center justify-center text-center pt-8 md:pt-12 pb-16 md:pb-20 bg-naaya-cream w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="max-w-4xl mx-auto">
                        <span className="text-naaya-terracotta-dark font-bold tracking-[0.3em] uppercase mb-6 block">Notre Histoire</span>
                        <h1 className="text-6xl md:text-8xl font-bold leading-[1.1] mb-8 font-heading">
                            Plus qu&apos;une boîte,<br />
                            <span className="italic font-light">un héritage.</span>
                        </h1>
                        <div className="w-24 h-1 bg-naaya-terracotta mx-auto rounded-full"></div>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-white/40 w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full text-center">
                    <div className="max-w-5xl mx-auto">
                        <Quote className="text-naaya-terracotta w-16 h-16 opacity-30 mb-8 mx-auto" />
                        <blockquote className="text-3xl md:text-5xl font-heading font-medium leading-tight mb-10">
                            « Je voulais laisser un héritage à mes enfants. naaya est né de ce désir de transmission. »
                        </blockquote>
                        <cite className="not-italic flex flex-col items-center">
                            <span className="text-xl font-bold">Christopher Nsiangani</span>
                            <span className="text-naaya-terracotta-dark uppercase tracking-widest text-sm font-semibold mt-2">Fondateur de naaya</span>
                        </cite>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-naaya-cream w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="grid grid-cols-12 gap-8 items-center">
                        <div className="col-span-12 lg:col-span-5 mb-12 lg:mb-0">
                            {/* Cadre de la vidéo : ratio 4:5 vertical, angles adoucis et légère ombre douce */}
                            <div className="aspect-[4/5] rounded-2xl bg-naaya-coral-100/50 flex items-center justify-center overflow-hidden relative shadow-lg shadow-black/5">
                                <video
                                    src="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Notre%20histoire%2Fnaaya-enfant-histoire-culture.mp4?alt=media&token=63de865d-300b-41eb-b4b6-f26646babfe6"
                                    poster="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Notre%20histoire%2Fenfant-quete-naaya.webp?alt=media&token=9e4deadf-4733-4d3c-8e56-0191f3285d19"
                                    className="w-full h-full object-cover"
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    preload="metadata"
                                    aria-label="Vidéo d'un enfant en quête de récits et de représentation culturelle"
                                />
                            </div>
                        </div>
                        <div className="col-span-12 lg:col-start-7 lg:col-span-6">
                            <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-tight font-heading">Le manque : <br /> une quête de <br /> représentation</h2>
                            <div className="space-y-6 text-lg text-naaya-dark/80 leading-relaxed">
                                <p>
                                    Pendant trop longtemps, les histoires racontées à nos enfants ont manqué de reflets. En cherchant des supports pour transmettre sa culture à ses propres enfants, Christopher a fait un constat amer : le manque de diversité et de profondeur culturelle dans les produits ludo-éducatifs classiques.
                                </p>
                                <p>
                                    naaya est née d&apos;un vide. Le vide laissé par l&apos;absence de récits qui célèbrent toutes les racines, qui honorent les héritages multiples et qui permettent à chaque enfant de se voir comme le héros de sa propre épopée.
                                </p>
                            </div>
                            <div className="mt-12 flex items-center gap-4 text-naaya-terracotta-dark">
                                <span className="h-px w-12 bg-naaya-terracotta"></span>
                                <span className="font-heading font-bold uppercase tracking-widest text-sm">Réparer l&apos;imaginaire</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-naaya-cream w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold font-heading text-naaya-dark mb-4">Les fondateurs</h2>
                        <p className="text-lg text-naaya-muted">Deux visions, une seule mission de transmission.</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-12 max-w-[1200px] mx-auto">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-[200px] h-[200px] rounded-full overflow-hidden border-4 border-white shadow-xl mb-6 relative">
                                <Image
                                    alt="Christopher Nsiangani portrait"
                                    className="w-full h-full object-cover"
                                    src="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Charte%20graphique%2FChristopher.webp?alt=media&token=4ac8030b-4c19-478a-8326-0eddca88a8c3"
                                    width={200}
                                    height={200}
                                />
                            </div>
                            <h3 className="text-2xl font-bold font-heading mb-2 text-naaya-dark">Christopher Nsiangani</h3>
                            <p className="text-naaya-terracotta-dark font-bold uppercase tracking-widest text-sm mb-4">Co-fondateur & visionnaire</p>
                            <p className="text-naaya-dark/80 leading-relaxed max-w-sm mx-auto">
                                « Je voulais laisser un héritage à mes enfants. naaya est né de ce désir de transmission. »
                            </p>
                            <a
                                href="https://www.linkedin.com/in/christopher-nsiangani/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Profil LinkedIn de Christopher Nsiangani"
                                className="mt-4 inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full text-sm font-semibold text-naaya-dark border border-naaya-dark/15 hover:border-naaya-terracotta hover:text-naaya-terracotta-dark transition-all duration-200"
                            >
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                                </svg>
                                LinkedIn
                            </a>
                        </div>
                        <div className="flex flex-col items-center text-center">
                            <div className="w-[200px] h-[200px] rounded-full overflow-hidden border-4 border-white shadow-xl mb-6 relative">
                                <Image
                                    alt="Swen Ravelontsalama portrait"
                                    className="w-full h-full object-cover"
                                    src="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Charte%20graphique%2FSwen.webp?alt=media&token=fb5bee5c-4fbd-43d0-9e8e-5ef05af29385"
                                    width={200}
                                    height={200}
                                />
                            </div>
                            <h3 className="text-2xl font-bold font-heading mb-2 text-naaya-dark">Swen Ravelontsalama</h3>
                            <p className="text-naaya-terracotta-dark font-bold uppercase tracking-widest text-sm mb-4">Co-fondateur & bâtisseur</p>
                            <p className="text-naaya-dark/80 leading-relaxed max-w-sm mx-auto">
                                « Deux amis, une même vision : célébrer la diversité par le récit. »
                            </p>
                            <a
                                href="https://www.linkedin.com/in/ravelontsalamaswen/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Profil LinkedIn de Swen Ravelontsalama"
                                className="mt-4 inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full text-sm font-semibold text-naaya-dark border border-naaya-dark/15 hover:border-naaya-terracotta hover:text-naaya-terracotta-dark transition-all duration-200"
                            >
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                                </svg>
                                LinkedIn
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-naaya-cream w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
                        <div className="max-w-2xl">
                            <h2 className="text-4xl md:text-5xl font-bold mb-6 font-heading">Nos engagements durables</h2>
                            <p className="text-lg text-naaya-muted leading-relaxed">Nous ne concevons pas seulement des jouets. Nous bâtissons un futur conscient, respectueux de l&apos;environnement et de l&apos;humain.</p>
                        </div>
                        <div className="hidden md:block">
                             <Leaf className="w-20 h-20 text-naaya-emerald-500/25" />
                        </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-white p-10 rounded-xl border border-naaya-cyan-200 flex flex-col items-center text-center group hover:border-naaya-cyan-500 transition-colors">
                            <div className="w-20 h-20 bg-naaya-cyan-100 text-naaya-cyan-900 rounded-full flex items-center justify-center mb-8 group-hover:bg-naaya-cyan-500 group-hover:text-white transition-all">
                                 <Radio className="w-10 h-10" />
                            </div>
                            <h4 className="text-xl font-bold mb-4">Zéro écran</h4>
                            <p className="text-naaya-muted">Reconnecter l&apos;enfant au tangible, au toucher et à l&apos;imagination pure sans interférences numériques.</p>
                        </div>
                        <div className="bg-white p-10 rounded-xl border border-naaya-emerald-200 flex flex-col items-center text-center group hover:border-naaya-emerald-500 transition-colors">
                            <div className="w-20 h-20 bg-naaya-emerald-100 text-naaya-emerald-900 rounded-full flex items-center justify-center mb-8 group-hover:bg-naaya-emerald-500 group-hover:text-white transition-all">
                                 <Sprout className="w-10 h-10" />
                            </div>
                            <h4 className="text-xl font-bold mb-4">Écologie</h4>
                            <p className="text-naaya-muted">Des matériaux biosourcés, une production locale et une réflexion profonde sur notre empreinte carbone.</p>
                        </div>
                        <div className="bg-white p-10 rounded-xl border border-naaya-coral-200 flex flex-col items-center text-center group hover:border-naaya-coral-500 transition-colors">
                            <div className="w-20 h-20 bg-naaya-coral-100 text-naaya-coral-900 rounded-full flex items-center justify-center mb-8 group-hover:bg-naaya-coral-500 group-hover:text-white transition-all">
                                 <BookOpen className="w-10 h-10" />
                            </div>
                            <h4 className="text-xl font-bold mb-4">Héritage durable</h4>
                            <p className="text-naaya-muted">Créer des objets qui durent, qui se transmettent de génération en génération, chargés de sens.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-naaya-cream w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="bg-naaya-terracotta rounded-xl p-12 md:p-24 text-center text-white relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
                        <div className="relative z-10">
                            <h2 className="text-4xl md:text-6xl font-heading font-bold mb-8">Prêt à commencer<br />leur épopée ?</h2>
                            <p className="text-xl mb-12 opacity-95 max-w-2xl mx-auto font-light">
                                Rejoignez des milliers de parents qui choisissent de transmettre bien plus qu&apos;un simple cadeau.
                            </p>
                            <Link
                                href="/boutique/"
                                className={`${HAND_DRAWN_CTA_BASE} bg-white text-naaya-terracotta-dark px-10 py-5 font-bold text-xl cursor-pointer`}
                            >
                                <HandDrawnPillOutline />
                                <span className="relative z-10">Offrir une histoire à mon enfant</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
