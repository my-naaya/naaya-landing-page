

import React from 'react';
import Image from 'next/image';
// Remplacement des Material Icons par Lucide React
import { Quote, Leaf, Radio, BookOpen, Sprout } from 'lucide-react';

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Notre Histoire : De la Transmission à l’Héritage | naaya',
    description: "Plongez dans l'origine de naaya. Découvrez le parcours de Christopher et Swen, deux pères passionnés par la transmission culturelle et la diversité.",
    robots: {
        index: false,
        follow: false,
    },
    alternates: {
        canonical: "/notre-histoire",
    }
};

export default function NotreHistoirePage() {
    return (
        <div className="bg-[#fffce8] text-[#1a281f] antialiased">
            {/* 
               Note: Header et Footer sont gérés par le layout global (src/app/layout.tsx).
               Seul le contenu du <main> est intégré ici.
            */}

            <section className="min-h-[80vh] flex flex-col items-center justify-center text-center py-20 bg-[#fffce8] w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="max-w-4xl mx-auto">
                        <span className="text-[#e94e16] font-bold tracking-[0.3em] uppercase mb-6 block">Notre Histoire</span>
                        <h1 className="text-6xl md:text-8xl font-bold leading-[1.1] mb-8 font-heading">
                            Plus qu&apos;une boîte,<br />
                            <span className="italic font-light">un héritage.</span>
                        </h1>
                        <div className="w-24 h-1 bg-[#e94e16] mx-auto rounded-full"></div>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-white/30 w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full text-center">
                    <div className="max-w-5xl mx-auto">
                        <Quote className="text-[#e94e16] w-16 h-16 opacity-30 mb-8 mx-auto" />
                        <blockquote className="text-3xl md:text-5xl font-heading font-medium leading-tight mb-10">
                            « Je voulais laisser un héritage à mes enfants. naaya est né de ce désir de transmission. »
                        </blockquote>
                        <cite className="not-italic flex flex-col items-center">
                            <span className="text-xl font-bold">Christopher Nsiangani</span>
                            <span className="text-[#e94e16] uppercase tracking-widest text-sm font-semibold mt-2">Fondateur de naaya</span>
                        </cite>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-[#fffce8] w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="grid grid-cols-12 gap-8 items-center">
                        <div className="col-span-12 lg:col-span-5 mb-12 lg:mb-0">
                            <div className="aspect-[4/5] rounded-xl bg-[#e94e16]/5 flex items-center justify-center overflow-hidden relative">
                                <Image
                                    alt="Poetic illustration of diverse cultural heritage"
                                    className="object-cover mix-blend-multiply opacity-80"
                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuA8nlc86E1Si0yDM-9A9owk1jClzDQ8-YVAs0mQPI3DKWm_hKEbUnz1h1F0IqbJ1AdRt5Cx9gs5L-NQDpL1tP7ZxYesHmskyrmciezcUTcoYDmGvkOsjz51IS5YyUCj9R9wWW4kZF4vbjQORs5GJwW9w5W358VEIz5RyJ48qkKbopqxs9fzfoKdvNapWG2bPw0GnVAYxpnAOsOUMyMVz15Y9ouvRADVW2SMULPjBvegyu5yeDp5N5AbAQmHPLLRgzKJ91DedAxxO84T"
                                    width={600}
                                    height={750}
                                />
                            </div>
                        </div>
                        <div className="col-span-12 lg:col-start-7 lg:col-span-6">
                            <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-tight font-heading">Le manque : <br /> une quête de <br /> représentation</h2>
                            <div className="space-y-6 text-lg text-[#1a281f]/80 leading-relaxed">
                                <p>
                                    Pendant trop longtemps, les histoires racontées à nos enfants ont manqué de reflets. En cherchant des supports pour transmettre sa culture à ses propres enfants, Christopher a fait un constat amer : le manque de diversité et de profondeur culturelle dans les produits ludo-éducatifs classiques.
                                </p>
                                <p>
                                    naaya est née d&apos;un vide. Le vide laissé par l&apos;absence de récits qui célèbrent toutes les racines, qui honorent les héritages multiples et qui permettent à chaque enfant de se voir comme le héros de sa propre épopée.
                                </p>
                            </div>
                            <div className="mt-12 flex items-center gap-4 text-[#e94e16]">
                                <span className="h-px w-12 bg-[#e94e16]"></span>
                                <span className="font-heading font-bold uppercase tracking-widest text-sm">Réparer l&apos;imaginaire</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-[#fffce8] w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold font-heading text-[#1a281f] mb-4">Les fondateurs</h2>
                        <p className="text-lg opacity-70">Deux visions, une seule mission de transmission.</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-12 max-w-[1200px] mx-auto">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-[200px] h-[200px] rounded-full overflow-hidden border-4 border-white shadow-xl mb-6 relative">
                                <Image
                                    alt="Christopher Nsiangani portrait"
                                    className="object-cover"
                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDiwlRw_G1AMsDMEq1KnxnykgeHbzeL2dFHzzsJHV2sNJ9QuSXU-1Hpv9XWx6P-1jTANvPuTOSPpgsz-VEdLiHx_4Plrek6ivDw9EKD4eMP-rWOJElyU0scr5XcODMnndunIRlgMYS1xT-k7ayIzy57xpXcxqD8K7MAradtkuTJTWU-Bk8FHVtVYIrd4Wp3Y2JC0_FgtWHj88oxzCZHZKVJvFOLmp8nUxFYz5PVEo1zYmjc-RaDatwggb6nLbJwSR0SYifZwmdigsRq"
                                    width={200}
                                    height={200}
                                />
                            </div>
                            <h3 className="text-2xl font-bold font-heading mb-2 text-[#1a281f]">Christopher Nsiangani</h3>
                            <p className="text-[#e94e16] font-bold uppercase tracking-widest text-sm mb-4">Co-fondateur & Visionnaire</p>
                            <p className="text-[#1a281f]/80 leading-relaxed max-w-sm mx-auto">
                                « Je voulais laisser un héritage à mes enfants. naaya est né de ce désir de transmission. »
                            </p>
                        </div>
                        <div className="flex flex-col items-center text-center">
                            <div className="w-[200px] h-[200px] rounded-full overflow-hidden border-4 border-white shadow-xl mb-6 relative">
                                <Image
                                    alt="Swen Ravelontsalama portrait"
                                    className="object-cover"
                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCKLiXpmHjLSWBNYZkAEBtX93UgVINUbs3VB6tVqwmHqaKWN2SAVDZy_KCfWs7lQh9MDNU9v3PawFzmDn2nAUjonDua_x0XdoorGU3m30HOhG8EyGPKgStnBMdKJbPYlmJBNdXgE-Rbvr95GiRZv2FSpuMj20qdEjiHPANml3G9r_nvmn1TiFiW1YwWODfo-zXBhzIePd0VbljtHC0dUAbkKzPd7d6xa4L0HLkghIivnfw9S5wm3b6GWcAlQNCwjSpPTisfRnorEJqx"
                                    width={200}
                                    height={200}
                                />
                            </div>
                            <h3 className="text-2xl font-bold font-heading mb-2 text-[#1a281f]">Swen Ravelontsalama</h3>
                            <p className="text-[#e94e16] font-bold uppercase tracking-widest text-sm mb-4">Co-fondateur & Bâtisseur</p>
                            <p className="text-[#1a281f]/80 leading-relaxed max-w-sm mx-auto">
                                « Deux amis, une même vision : célébrer la diversité par le récit. »
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-[#fffce8] w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
                        <div className="max-w-2xl">
                            <h2 className="text-4xl md:text-5xl font-bold mb-6 font-heading">Nos engagements durables</h2>
                            <p className="text-lg opacity-70 leading-relaxed">Nous ne concevons pas seulement des jouets. Nous bâtissons un futur conscient, respectueux de l&apos;environnement et de l&apos;humain.</p>
                        </div>
                        <div className="hidden md:block">
                             <Leaf className="w-20 h-20 text-[#e94e16]/10" />
                        </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-white p-10 rounded-xl border border-[#e94e16]/10 flex flex-col items-center text-center group hover:border-[#e94e16]/40 transition-colors">
                            <div className="w-20 h-20 bg-[#e94e16]/10 rounded-full flex items-center justify-center mb-8 group-hover:bg-[#e94e16] group-hover:text-white transition-all">
                                 <Radio className="w-10 h-10" />
                            </div>
                            <h4 className="text-xl font-bold mb-4">Zéro écran</h4>
                            <p className="text-[#1a281f]/60">Reconnecter l&apos;enfant au tangible, au toucher et à l&apos;imagination pure sans interférences numériques.</p>
                        </div>
                        <div className="bg-white p-10 rounded-xl border border-[#e94e16]/10 flex flex-col items-center text-center group hover:border-[#e94e16]/40 transition-colors">
                            <div className="w-20 h-20 bg-[#e94e16]/10 rounded-full flex items-center justify-center mb-8 group-hover:bg-[#e94e16] group-hover:text-white transition-all">
                                 <Sprout className="w-10 h-10" />
                            </div>
                            <h4 className="text-xl font-bold mb-4">Écologie</h4>
                            <p className="text-[#1a281f]/60">Des matériaux biosourcés, une production locale et une réflexion profonde sur notre empreinte carbone.</p>
                        </div>
                        <div className="bg-white p-10 rounded-xl border border-[#e94e16]/10 flex flex-col items-center text-center group hover:border-[#e94e16]/40 transition-colors">
                            <div className="w-20 h-20 bg-[#e94e16]/10 rounded-full flex items-center justify-center mb-8 group-hover:bg-[#e94e16] group-hover:text-white transition-all">
                                 <BookOpen className="w-10 h-10" />
                            </div>
                            <h4 className="text-xl font-bold mb-4">Héritage durable</h4>
                            <p className="text-[#1a281f]/60">Créer des objets qui durent, qui se transmettent de génération en génération, chargés de sens.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-20 bg-[#fffce8] w-full">
                <div className="max-w-[1200px] mx-auto px-6 lg:px-16 w-full">
                    <div className="bg-[#e94e16] rounded-xl p-12 md:p-24 text-center text-white relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
                        <div className="relative z-10">
                            <h2 className="text-4xl md:text-6xl font-display font-bold mb-8 font-heading">Prêt à commencer<br />leur épopée ?</h2>
                            <p className="text-xl mb-12 opacity-90 max-w-2xl mx-auto font-light">
                                Rejoignez des milliers de parents qui choisissent de transmettre bien plus qu&apos;un simple cadeau.
                            </p>
                            <button className="bg-white text-[#e94e16] px-10 py-5 rounded-full font-bold text-xl hover:scale-105 transition-transform shadow-lg cursor-pointer">
                                Offrir une histoire à mon enfant
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
