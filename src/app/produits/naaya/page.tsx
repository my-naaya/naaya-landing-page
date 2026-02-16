import ProductJsonLd from '@/components/seo/ProductJsonLd';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: 'Boîte à histoires Naaya - Boutique',
};

export default function ShopPage() {
    return (
        <div className="bg-background-light dark:bg-background-dark text-naaya-green dark:text-gray-100 transition-colors duration-300">
            <ProductJsonLd
                name="Boîte à histoires naaya"
                description="Conteuse audio sans écran et éco-conçue pour enfants de 3 à 8 ans. Histoires calmes, éveil musical et découverte du monde."
                image="https://my-naaya.com/assets/header-child.webp"
                price="79.90"
                currency="EUR"
                brand="naaya"
                sku="naaya-01"
                offerUrl="https://my-naaya.com/produits/naaya"
                availability="InStock"
            />

            {/* Hero Section */}
            <section className="relative bg-naaya-cream dark:bg-[#2a1e1a] overflow-hidden pt-12 pb-20 lg:pt-24 lg:pb-32 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">

                        {/* Image Desktop Order 2 / Mobile Order 1... wait, HTML says order-2 lg:order-1. 
                Actually standard practice is text left image right usually, but let's follow HTML.
                HTML: order-2 lg:order-1 group -> Image
                HTML: order-1 lg:order-2 space-y-8 -> Text
                So on Desktop: Image Left, Text Right. 
            */}

                        <div className="relative order-2 lg:order-1 group">
                            <div className="absolute inset-0 bg-primary/10 rounded-xl transform rotate-3 scale-95 transition-transform group-hover:rotate-1"></div>
                            <div className="relative rounded-xl overflow-hidden shadow-xl aspect-square bg-white dark:bg-white/5">
                                <img
                                    alt="Wooden educational toy box on a table"
                                    className="w-full h-full object-cover transform transition duration-700 hover:scale-105"
                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDH95VI4r4ZeII-WsyXQjgl8nXAo_pGJtEP1xDuK3p7W2asyyGaF6nrSSrd-YOTpye_tJEbaZfJ60wFWEbMG2gAQRAaFia2QGXqELsztDlBe5DpNbZhYN-giXkOVRyYdG12mzDnh-SYhsVShcLkv_ZGAo3gCYZZqC1MSbAokHog2AVP2-rkHuTH7sjc7BJiPqSEDE2ZgAzUyheLKgbKEDD0lKA8HV80ABLdokdHidULjnXWvw4483xw96cUV7DSBcbXiCX_Yc6DW8_9"
                                />
                                <div className="absolute top-6 left-6 bg-white/90 backdrop-blur text-xs font-bold uppercase tracking-wide text-naaya-green py-2 px-4 rounded-full shadow-sm flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                                    Fabriqué en France
                                </div>
                            </div>
                        </div>

                        <div className="order-1 lg:order-2 space-y-8">
                            <div className="space-y-4">
                                <div className="inline-flex items-center space-x-2 text-primary font-bold text-sm uppercase tracking-wider">
                                    <span className="material-icons-round text-base">eco</span>
                                    <span>Éco-conçu & Éthique</span>
                                </div>
                                <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold font-quicksand text-naaya-green dark:text-white leading-tight">
                                    L'aventure commence ici, <span className="text-primary">sans ondes</span> et sans écrans.
                                </h1>
                                <p className="text-lg text-gray-600 dark:text-gray-300 max-w-lg leading-relaxed">
                                    Naaya : La première boîte à histoires bio-sourcée et fabriquée en France. Offrez à vos enfants un imaginaire sans limites.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                                <div className="flex flex-col">
                                    <span className="text-3xl font-bold text-naaya-green dark:text-white">79,90€</span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">Livraison offerte dès 100€</span>
                                </div>
                                <button className="group flex items-center justify-center gap-3 bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-lg shadow-primary/30 transition-all transform hover:-translate-y-1 cursor-pointer">
                                    Rejoindre l'aventure
                                    <span className="material-icons-round group-hover:translate-x-1 transition-transform">arrow_forward</span>
                                </button>
                            </div>
                            <div className="pt-6 border-t border-gray-200/50 dark:border-white/10 flex gap-6 text-sm text-gray-500 dark:text-gray-400">
                                <div className="flex items-center gap-2">
                                    <span className="material-icons-round text-green-600 text-lg">check_circle</span>
                                    <span>Garantie 2 ans</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="material-icons-round text-green-600 text-lg">check_circle</span>
                                    <span>Satisfait ou remboursé</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
                <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-naaya-yellow rounded-full mix-blend-multiply filter blur-3xl opacity-50 dark:opacity-5 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 bg-green-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 dark:opacity-5 pointer-events-none"></div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-white dark:bg-background-dark">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-3 gap-8 lg:gap-12">

                        {/* Feature 1 */}
                        <div className="bg-background-light dark:bg-white/5 p-8 rounded-lg group hover:shadow-lg transition-all duration-300">
                            <div className="w-14 h-14 bg-white dark:bg-white/10 rounded-full flex items-center justify-center text-primary mb-6 shadow-sm group-hover:scale-110 transition-transform">
                                <span className="material-icons-round text-3xl">wifi_off</span>
                            </div>
                            <h3 className="text-xl font-bold text-naaya-green dark:text-white mb-3">Zéro ondes</h3>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                                Conçu pour protéger la santé de vos enfants. Aucune émission d'ondes, pas de WiFi, pas de Bluetooth. Juste de l'imagination.
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="bg-background-light dark:bg-white/5 p-8 rounded-lg group hover:shadow-lg transition-all duration-300">
                            <div className="w-14 h-14 bg-white dark:bg-white/10 rounded-full flex items-center justify-center text-primary mb-6 shadow-sm group-hover:scale-110 transition-transform">
                                <span className="material-icons-round text-3xl">forest</span>
                            </div>
                            <h3 className="text-xl font-bold text-naaya-green dark:text-white mb-3">Bio-sourcée & Durable</h3>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                                Fabriquée à partir de matériaux recyclés et bio-sourcés. Un boîtier robuste pensé pour durer et respecter la planète.
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="bg-background-light dark:bg-white/5 p-8 rounded-lg group hover:shadow-lg transition-all duration-300">
                            <div className="w-14 h-14 bg-white dark:bg-white/10 rounded-full flex items-center justify-center text-primary mb-6 shadow-sm group-hover:scale-110 transition-transform">
                                <span className="material-icons-round text-3xl">auto_stories</span>
                            </div>
                            <h3 className="text-xl font-bold text-naaya-green dark:text-white mb-3">L'aventure continue</h3>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                                Une bibliothèque évolutive. Téléchargez de nouvelles histoires et aventures pour grandir avec votre enfant.
                            </p>
                        </div>

                    </div>
                </div>
            </section>

            {/* Promise Section */}
            <section className="py-16 bg-naaya-cream/30 dark:bg-naaya-cream/5 border-y border-naaya-cream/50 dark:border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-naaya-cream dark:bg-[#2f241f] rounded-lg lg:rounded-xl p-8 lg:p-12 shadow-sm relative overflow-hidden text-center">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-naaya-yellow/30 rounded-full blur-3xl pointer-events-none"></div>
                        <div className="relative z-10 max-w-4xl mx-auto">
                            <h2 className="text-3xl lg:text-4xl font-quicksand font-bold text-naaya-green dark:text-naaya-yellow mb-8 lg:mb-12">
                                La promesse Naaya
                            </h2>
                            <div className="grid md:grid-cols-3 gap-8 lg:gap-12 text-left md:text-center">

                                {/* Promise 1 */}
                                <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 rounded-full bg-white dark:bg-white/10 flex items-center justify-center mb-4 shadow-sm text-primary">
                                        <span className="material-icons-round text-3xl">psychology</span>
                                    </div>
                                    <h3 className="text-xl font-quicksand font-bold text-naaya-green dark:text-white mb-2">Éducation Positive</h3>
                                    <p className="text-naaya-green/80 dark:text-gray-300 text-sm leading-relaxed">
                                        Nous accompagnons l'éveil de l'enfant avec douceur, en stimulant son autonomie et sa confiance, loin des écrans.
                                    </p>
                                </div>

                                {/* Promise 2 */}
                                <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 rounded-full bg-white dark:bg-white/10 flex items-center justify-center mb-4 shadow-sm text-primary">
                                        <span className="material-icons-round text-3xl">recycling</span>
                                    </div>
                                    <h3 className="text-xl font-quicksand font-bold text-naaya-green dark:text-white mb-2">Écologie Radicale</h3>
                                    <p className="text-naaya-green/80 dark:text-gray-300 text-sm leading-relaxed">
                                        Un engagement sans compromis : matériaux bio-sourcés, zéro plastique vierge, et une conception 100% saine sans ondes.
                                    </p>
                                </div>

                                {/* Promise 3 */}
                                <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 rounded-full bg-white dark:bg-white/10 flex items-center justify-center mb-4 shadow-sm text-primary">
                                        <span className="material-icons-round text-3xl">handshake</span>
                                    </div>
                                    <h3 className="text-xl font-quicksand font-bold text-naaya-green dark:text-white mb-2">Héritage Durable</h3>
                                    <p className="text-naaya-green/80 dark:text-gray-300 text-sm leading-relaxed">
                                        Fabriqué en France avec amour, Naaya est un objet précieux conçu pour durer, se réparer et se transmettre.
                                    </p>
                                </div>

                            </div>
                            <div className="mt-10 pt-8 border-t border-naaya-green/10 dark:border-white/10">
                                <p className="font-quicksand italic text-naaya-green dark:text-naaya-yellow text-lg">
                                    "Parce que l'avenir de nos enfants s'écrit aujourd'hui, dans le respect de leur rythme et de leur planète."
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Audio & Subscription Split Section */}
            <section className="py-20 bg-background-light dark:bg-[#1a110e]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-12 gap-12">

                        {/* Audio List (Left - 7 cols) */}
                        <div className="lg:col-span-7 space-y-8">
                            <div className="mb-8">
                                <h2 className="text-3xl font-bold text-naaya-green dark:text-white mb-4">Écoutez la magie</h2>
                                <p className="text-gray-600 dark:text-gray-300">Découvrez des extraits de nos contes audio exclusifs, racontés par des voix chaleureuses.</p>
                            </div>
                            <div className="bg-white dark:bg-white/5 rounded-lg p-6 shadow-sm border border-gray-100 dark:border-white/5 space-y-6">

                                {/* Audio Item 1 */}
                                <div className="group cursor-pointer">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-4">
                                            <button className="w-10 h-10 rounded-full bg-primary/10 group-hover:bg-primary text-primary group-hover:text-white flex items-center justify-center transition-colors">
                                                <span className="material-icons-round">play_arrow</span>
                                            </button>
                                            <div>
                                                <h4 className="font-bold text-naaya-green dark:text-white">Le Voyage de Plume</h4>
                                                <span className="text-xs text-gray-500 uppercase tracking-wide">Aventure</span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-gray-500">02:45</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-1/3 rounded-full"></div>
                                    </div>
                                </div>

                                {/* Audio Item 2 */}
                                <div className="group cursor-pointer">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-4">
                                            <button className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors">
                                                <span className="material-icons-round">play_arrow</span>
                                            </button>
                                            <div>
                                                <h4 className="font-bold text-naaya-green dark:text-white">La Forêt Enchantée</h4>
                                                <span className="text-xs text-gray-500 uppercase tracking-wide">Conte</span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-gray-500">03:12</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-0 group-hover:w-1/4 transition-all duration-700 rounded-full"></div>
                                    </div>
                                </div>

                                {/* Audio Item 3 */}
                                <div className="group cursor-pointer">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-4">
                                            <button className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors">
                                                <span className="material-icons-round">play_arrow</span>
                                            </button>
                                            <div>
                                                <h4 className="font-bold text-naaya-green dark:text-white">Douce Nuit</h4>
                                                <span className="text-xs text-gray-500 uppercase tracking-wide">Sommeil</span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-gray-500">05:00</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-0 group-hover:w-1/6 transition-all duration-700 rounded-full"></div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Subscription Card (Right - 5 cols) */}
                        <div className="lg:col-span-5">
                            <div className="h-full bg-naaya-yellow rounded-lg p-8 relative overflow-hidden flex flex-col justify-center">
                                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-30 rounded-full"></div>
                                <div className="relative z-10">
                                    <div className="w-12 h-12 bg-naaya-green rounded-full flex items-center justify-center text-naaya-yellow mb-6">
                                        <span className="material-icons-round">star</span>
                                    </div>
                                    <h3 className="text-2xl font-bold text-naaya-green mb-3">Abonnement Découverte</h3>
                                    <p className="text-naaya-green/80 mb-8 leading-relaxed">
                                        Recevez de nouvelles histoires chaque mois directement sur votre compte Naaya. Renouvelez l'imaginaire à l'infini.
                                    </p>
                                    <div className="bg-white/40 backdrop-blur-sm rounded-xl p-4 mb-6 border border-white/20">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-naaya-green font-medium">Prix mensuel</span>
                                            <span className="text-naaya-green font-bold">9,90€ / mois</span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm text-naaya-green/70">
                                            <span>Sans engagement</span>
                                            <span className="material-icons-round text-base">check</span>
                                        </div>
                                    </div>
                                    <button className="w-full bg-naaya-green hover:bg-naaya-green/90 text-white font-semibold py-4 rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer">
                                        En savoir plus
                                        <span className="material-icons-round text-sm">arrow_forward</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* Large Bottom Image */}
            <section className="h-64 md:h-80 w-full relative overflow-hidden">
                <img
                    alt="Child reading book in soft warm light atmosphere"
                    className="w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuA5jgZZ3MYwvY2ow86DruMOTotfA4jyDREQsam22oXomsq19sDUD9lrVDdPQa9PAwM0XAsCZovpm3X-RW3DdpcT4paYeUhCGlqT8C3FRu7dHpOS-kYtFl3VcndKSFCXpkvHLJrh2vFfm7iWq9ELFr_d_-G5lIqXfAvIX9zfBYZH1iUEwwcKuIoNNIF1spgAjArAxj6O685J_kJF_LplZXM8jhvG6pG3WbGs8tFx5slfoMfS-xvalu7qVLY8AulF09-ev9uQxUgRZoyo"
                />
                <div className="absolute inset-0 bg-primary/20 mix-blend-multiply"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <h2 className="text-3xl md:text-5xl font-bold text-white text-center px-4 drop-shadow-md">
                        Cultivez leur imagination
                    </h2>
                </div>
            </section>

        </div>
    );
}
