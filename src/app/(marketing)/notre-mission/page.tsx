import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
// Remplacement des Material Icons par Lucide React
import { Infinity as InfinityIcon, Users, Accessibility, Recycle, Handshake, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
    title: "Notre Mission : L'Éveil par l'Imaginaire et l'Éco-Conception | naaya",
    description: "Découvrez l'engagement de naaya pour un éveil des enfants sans écrans, durable, socialement engagé et respectueux de leur développement culturel.",
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: "/notre-mission/",
    }
};

export default function NotreMissionPage() {
    return (
        <div className="bg-background-light text-text-main flex flex-col">

            {/* Hero Section */}
            <section className="bg-naaya-cream pt-8 md:pt-12 pb-16 md:pb-20 relative overflow-hidden">
                {/* Decorative blur */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-naaya-yellow/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                <div className="max-w-[1200px] mx-auto px-6 text-left md:text-center relative z-10">
                    <span className="inline-block py-1 px-3 rounded-full bg-naaya-yellow/30 text-naaya-terracotta text-xs font-bold uppercase tracking-wider mb-6">Manifeste éco-responsable</span>
                    <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold leading-[1.1] tracking-tight text-text-main mb-8 max-w-4xl mx-auto font-heading">
                        Une boîte avec du sens,<br className="hidden md:block" /> de l'idée à l'oreille
                    </h1>
                    <p className="text-lg md:text-xl text-text-muted max-w-2xl mx-auto leading-relaxed">
                        Nous éveillons la curiosité et la confiance des enfants au sein d’une bulle préservée, sans onde ni écran, pour inviter générations et cultures à se rencontrer à travers la voix et la magie de l’imaginaire.
                    </p>
                </div>
            </section>

            {/* 4 Pillars Grid */}
            <section className="py-24 bg-white">
                <div className="max-w-[1200px] mx-auto px-6">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold text-text-main mb-4 font-heading">Les 4 piliers de notre engagement</h2>
                            <p className="text-text-muted max-w-lg">Notre boussole pour créer des produits qui durent et qui respectent ceux qui les fabriquent comme ceux qui les utilisent.</p>
                        </div>
                        {/* Link removed as per clean implementation, can be added if needed */}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                        {/* Pillar 1 */}
                        <div className="group relative bg-background-light border border-naaya-yellow/50 rounded-xl p-8 hover:shadow-xl hover:shadow-naaya-yellow/10 transition-all duration-300 hover:-translate-y-1">
                            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-naaya-terracotta mb-6 shadow-sm group-hover:bg-naaya-terracotta group-hover:text-white transition-colors">
                                 <InfinityIcon className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-text-main font-heading">Transmission</h3>
                            <p className="text-text-muted leading-relaxed">Une qualité sonore pensée pour durer et se transmettre entre générations. Nous combattons l'obsolescence programmée par une ingénierie robuste.</p>
                        </div>

                        {/* Pillar 2 */}
                        <div className="group relative bg-background-light border border-naaya-yellow/50 rounded-xl p-8 hover:shadow-xl hover:shadow-naaya-yellow/10 transition-all duration-300 hover:-translate-y-1">
                            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-naaya-terracotta mb-6 shadow-sm group-hover:bg-naaya-terracotta group-hover:text-white transition-colors">
                                 <Users className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-text-main font-heading">Diversité</h3>
                            <p className="text-text-muted leading-relaxed">Des produits modulaires adaptés à tous les styles de vie et d'écoute. Personnalisables pour s'intégrer harmonieusement dans chaque foyer.</p>
                        </div>

                        {/* Pillar 3 */}
                        <div className="group relative bg-background-light border border-naaya-yellow/50 rounded-xl p-8 hover:shadow-xl hover:shadow-naaya-yellow/10 transition-all duration-300 hover:-translate-y-1">
                            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-naaya-terracotta mb-6 shadow-sm group-hover:bg-naaya-terracotta group-hover:text-white transition-colors">
                                 <Accessibility className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-text-main font-heading">Inclusion</h3>
                            <p className="text-text-muted leading-relaxed">Une conception accessible favorisant l'autonomie de tous. Interface simplifiée et retours haptiques pour une utilisation universelle.</p>
                        </div>

                        {/* Pillar 4 */}
                        <div className="group relative bg-background-light border border-naaya-yellow/50 rounded-xl p-8 hover:shadow-xl hover:shadow-naaya-yellow/10 transition-all duration-300 hover:-translate-y-1">
                            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-naaya-terracotta mb-6 shadow-sm group-hover:bg-naaya-terracotta group-hover:text-white transition-colors">
                                 <Recycle className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-text-main font-heading">Économie circulaire</h3>
                            <p className="text-text-muted leading-relaxed">Matériaux bio-sourcés et réparabilité totale. Chaque composant peut être remplacé, et en fin de vie, recyclé à 98%.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Lifecycle Infographic */}
            <section className="py-24 bg-background-light overflow-hidden">
                <div className="max-w-[1200px] mx-auto px-6">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl md:text-4xl font-bold text-text-main mb-4 font-heading">Le cycle de vie naaya</h2>
                        <p className="text-text-muted">La transparence débute par savoir d'où l'on vient.</p>
                    </div>

                    <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-[2px] bg-naaya-yellow/40 -z-0"></div>

                        {/* Step 1 */}
                        <div className="relative flex flex-col items-center text-center group">
                            <div className="relative z-10 w-24 h-24 rounded-full bg-naaya-yellow flex items-center justify-center mb-8 shadow-inner shadow-orange-900/10">
                                <span className="text-4xl font-black text-naaya-terracotta/80 font-body">01</span>
                            </div>
                            <h3 className="text-xl font-bold mb-2 font-heading">Conception</h3>
                            <div className="bg-white rounded-lg p-4 shadow-sm w-full max-w-[300px] border border-naaya-yellow/20">
                                <p className="text-sm font-semibold text-naaya-terracotta mb-1">Partenaire ICAM</p>
                                <p className="text-sm text-text-muted">Recherche fondamentale sur l'acoustique durable et l'optimisation des volumes.</p>
                            </div>
                        </div>

                        {/* Step 2 */}
                        <div className="relative flex flex-col items-center text-center group">
                            <div className="relative z-10 w-24 h-24 rounded-full bg-naaya-yellow flex items-center justify-center mb-8 shadow-inner shadow-orange-900/10">
                                <span className="text-4xl font-black text-naaya-terracotta/80 font-body">02</span>
                            </div>
                            <h3 className="text-xl font-bold mb-2 font-heading">Ingénierie</h3>
                            <div className="bg-white rounded-lg p-4 shadow-sm w-full max-w-[300px] border border-naaya-yellow/20">
                                <p className="text-sm font-semibold text-naaya-terracotta mb-1">Architecture Tweener</p>
                                <p className="text-sm text-text-muted">Développement mécanique pour une démontabilité sans outils spécifiques.</p>
                            </div>
                        </div>

                        {/* Step 3 */}
                        <div className="relative flex flex-col items-center text-center group">
                            <div className="relative z-10 w-24 h-24 rounded-full bg-naaya-yellow flex items-center justify-center mb-8 shadow-inner shadow-orange-900/10">
                                <span className="text-4xl font-black text-naaya-terracotta/80 font-body">03</span>
                            </div>
                            <h3 className="text-xl font-bold mb-2 font-heading">Matière</h3>
                            <div className="bg-white rounded-lg p-4 shadow-sm w-full max-w-[300px] border border-naaya-yellow/20">
                                <p className="text-sm font-semibold text-naaya-terracotta mb-1">Bio-sourcé 100%</p>
                                <p className="text-sm text-text-muted">Utilisation de polymères végétaux et de lin normand pour le chassis.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Social Engagement Highlight */}
            <section className="py-24 bg-naaya-yellow/30 border-y border-naaya-yellow/50">
                <div className="max-w-[1200px] mx-auto px-6">
                    <div className="flex flex-col lg:flex-row items-center gap-12">
                        <div className="flex-1 space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-naaya-terracotta/10 text-naaya-terracotta text-xs font-bold uppercase tracking-wider">
                                 <Handshake className="w-4 h-4" />
                                Partenariat social
                            </div>
                            <h2 className="text-3xl md:text-5xl font-bold text-text-main leading-tight font-heading">
                                Fabriqué en France,<br />par des mains expertes.
                            </h2>
                            <p className="text-lg text-text-muted leading-relaxed">
                                Nous collaborons fièrement avec un ESAT (Établissement et Service d'Aide par le Travail) en région Hauts-de-France. Chaque boîte à histoire naaya est assemblée manuellement, favorisant l'insertion professionnelle et garantissant un soin méticuleux à chaque détail.
                            </p>
                            <div className="pt-4">
                                <Link
                                    href="/boutique/"
                                    className={`${HAND_DRAWN_CTA_BASE} gap-2 bg-text-main text-white px-8 py-3 font-bold hover:bg-naaya-terracotta`}
                                >
                                    <HandDrawnPillOutline strokeColor="#fffce8" />
                                    <span className="relative z-10">Découvrir la boîte naaya</span>
                                    <ArrowRight className="relative z-10 w-4 h-4" />
                                </Link>
                            </div>
                        </div>

                        <div className="flex-1 w-full">
                            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl bg-gray-200 group">
                                <Image
                                    src="/images/esat-atelier.jpg"
                                    alt="Gros plan sur des mains assemblant des composants électroniques dans un atelier lumineux"
                                    fill
                                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
                                <div className="absolute bottom-6 left-6 text-white pointer-events-none">
                                    <p className="font-bold text-lg font-body">Atelier ESAT</p>
                                    <p className="text-sm opacity-80">Hauts-de-France</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
