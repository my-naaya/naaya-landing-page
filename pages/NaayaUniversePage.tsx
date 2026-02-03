import React, { useEffect } from 'react';
import founderImg from '@/assets/christopher-nsiangani.webp';

// --- CUSTOM ICONS (Pour remplacer les emojis par des icônes SVG plus premium) ---
const IconDiversity = () => (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-naaya-terracotta" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const IconLeaf = () => (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-naaya-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
);
const IconHeart = () => (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-naaya-terracotta" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
);
const IconShield = () => (
    <svg className="w-8 h-8 md:w-10 md:h-10 text-naaya-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
);


// Composant Carte Valeur Redessiné
const ValueCard: React.FC<{ icon: React.ReactNode; title: string; text: string; delay?: string }> = ({ icon, title, text, delay = "0" }) => (
    <div className={`bg-white p-8 md:p-10 rounded-[2rem] shadow-sm border border-naaya-cream/50 text-left hover:shadow-xl hover:-translate-y-1 transition-all duration-300 md:h-full flex flex-col items-start`}>
        <div className="bg-naaya-cream/30 p-4 rounded-2xl mb-6 inline-block">
            {icon}
        </div>
        <h3 className="text-xl md:text-2xl font-bold text-naaya-dark font-sans mb-4">{title}</h3>
        <p className="naaya-p-standard text-naaya-dark/70">{text}</p>
    </div>
);

// Composant Carte Fondateur Amélioré
const FounderCard: React.FC<{
    name: string;
    role: string;
    description: string;
    email: string;
    image?: string;
    reversed?: boolean; // Option pour alterner image gauche/droite
}> = ({ name, role, description, email, image, reversed = false }) => (
    <div className={`bg-white rounded-[2rem] overflow-hidden shadow-lg border border-naaya-cream/50 flex flex-col md:flex-row ${reversed ? 'md:flex-row-reverse' : ''} items-stretch max-w-5xl mx-auto transition-transform hover:scale-[1.01] duration-500`}>
        <div className="md:w-5/12 bg-naaya-cream/20 relative min-h-[300px] md:min-h-[400px]">
            {/* Image container with sophisticated masking */}
            <div className="absolute inset-4 md:inset-6 rounded-[2rem] overflow-hidden shadow-inner bg-white">
                {image ? (
                    <img src={image} alt={name} className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700" />
                ) : (
                    <div className="w-full h-full bg-naaya-cream flex items-center justify-center text-4xl">👋</div>
                )}
            </div>
            {/* Déco circles */}
            <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-naaya-terracotta/20 rounded-full blur-xl"></div>
            <div className="absolute bottom-0 left-0 -ml-6 -mb-6 w-32 h-32 bg-naaya-green/20 rounded-full blur-xl"></div>
        </div>

        <div className="p-8 md:p-12 lg:p-16 md:w-7/12 flex flex-col justify-center">
            <h4 className="text-3xl md:text-4xl font-bold text-naaya-dark font-sans mb-2">{name}</h4>
            <div className="inline-block bg-naaya-terracotta/10 px-3 py-1 rounded-full w-fit mb-6">
                <p className="text-naaya-terracotta font-bold text-xs md:text-sm uppercase tracking-wider">{role}</p>
            </div>
            <p className="naaya-p-standard text-naaya-dark/80 mb-8 leading-relaxed italic border-l-4 border-naaya-cream pl-4">
                "{description}"
            </p>
            <a href={`mailto:${email}`} className="group inline-flex items-center text-naaya-dark font-bold hover:text-naaya-terracotta transition-colors">
                Me contacter
                <svg className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
            </a>
        </div>
    </div>
);

const NaayaUniversePage: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-white">

            {/* --- HERO SECTION --- */}
            {/* Fond sombre immersif avec formes organiques animées */}
            <div className="bg-naaya-dark text-naaya-cream py-24 pt-32 md:py-40 px-6 relative overflow-hidden">
                {/* Animated Blobs */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-naaya-terracotta/40 rounded-full mix-blend-screen filter blur-[80px] opacity-30 animate-blob"></div>
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-naaya-sage/20 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-blob animation-delay-2000"></div>

                <div className="relative z-10 max-w-5xl mx-auto text-center">
                    <span className="inline-block py-1 px-3 rounded-full bg-white/10 text-white/80 text-sm font-bold tracking-widest uppercase mb-6 backdrop-blur-sm border border-white/10">
                        Notre Manifeste
                    </span>
                    <h1 className="naaya-h1-standard text-white mb-8">
                        L'univers de <span className="text-naaya-terracotta">naaya</span>
                    </h1>
                    <p className="text-xl md:text-2xl font-medium leading-relaxed max-w-3xl mx-auto opacity-90 text-balance">
                        Offrir aux enfants un voyage culturel sans écran, à travers la voix, l’écoute et l’imaginaire.
                    </p>
                </div>

                {/* Curve separator at bottom */}
                <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none rotate-180">
                    <svg className="relative block w-[calc(100%+1.3px)] h-[60px] md:h-[100px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" className="fill-white"></path>
                    </svg>
                </div>
            </div>

            {/* --- SECTION 1: STORYTELLING (Why Naaya) --- */}
            <section className="py-24 px-4 md:px-6 max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">

                    {/* Image / Visuel à gauche */}
                    <div className="w-full lg:w-1/2 relative">
                        <div className="relative aspect-square md:aspect-[4/3] rounded-[2rem] overflow-hidden bg-naaya-cream/20 border-8 border-white shadow-2xl transform lg:rotate-1 hover:scale-[1.01] transition-transform duration-500">
                            {/* Abstract visual since we might not have a photo yet */}
                            <div className="absolute inset-0 bg-gradient-to-br from-naaya-terracotta/20 to-naaya-cream flex items-center justify-center">
                                <span className="text-[10rem] opacity-20">🌍</span>
                            </div>
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
                        </div>
                        {/* Floating elements */}
                        <div className="absolute -bottom-8 -left-8 bg-white p-6 rounded-3xl shadow-xl max-w-xs border border-naaya-cream hidden md:block">
                            <p className="font-sans font-bold text-naaya-dark text-lg">"Sans onde ni écran"</p>
                            <p className="text-sm text-naaya-dark/60 mt-1">Une bulle protégée pour rêver.</p>
                        </div>
                    </div>

                    {/* Texte à droite */}
                    <div className="w-full lg:w-1/2">
                        <h2 className="naaya-h2-standard mb-8">Pourquoi naaya ?</h2>
                        <div className="space-y-6 naaya-p-standard text-naaya-dark/80">
                            <p>
                                Le constat est simple : trop d'enfants grandissent sans histoires qui leur ressemblent vraiment, souvent captifs des écrans et déconnectés de leurs racines culturelles.
                            </p>
                            <div className="pl-6 border-l-4 border-naaya-terracotta/30 italic my-8">
                                <p className="font-medium text-naaya-dark">
                                    "Chaque enfant mérite de se reconnaître dans les histoires qu’il écoute. Chaque culture mérite d’être racontée avec respect et tendresse."
                                </p>
                            </div>
                            <p>
                                Nous avons imaginé <strong>une boîte à histoires sans onde ni distraction visuelle</strong>, entièrement centrée sur la voix. Car c'est la voix qui raconte, qui relie et qui transmet.
                            </p>
                            <p>
                                naaya est une invitation aux familles pour <strong>découvrir, créer et partager</strong> des récits inspirés des cultures du monde.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- SECTION 2: PILIERS (Grid) --- */}
            <section className="py-24 px-4 md:px-6 bg-naaya-cream/30 relative">
                {/* Background decorative patterns */}
                <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-white to-transparent"></div>

                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
                        <span className="text-naaya-terracotta font-bold uppercase tracking-wider text-sm mb-4 block">Nos Fondations</span>
                        <h2 className="naaya-h2-standard mb-6">Nos 4 Piliers Fondateurs</h2>
                        <p className="naaya-p-standard text-naaya-dark/70">
                            Plus qu'un jouet, naaya est un projet de société qui vise à bâtir des ponts entre les cultures et les générations.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                        <ValueCard
                            icon={<IconDiversity />}
                            title="Diversité Culturelle"
                            text="Célébrer et partager la richesse des cultures africaines et du monde."
                        />
                        <ValueCard
                            icon={<IconLeaf />}
                            title="Durabilité"
                            text="Concevoir des produits éco-conçus, réparables et respectueux de l’environnement."
                        />
                        <ValueCard
                            icon={<IconHeart />}
                            title="Inclusion"
                            text="Créer des contenus accessibles où chaque enfant peut enfin se reconnaître."
                        />
                        <ValueCard
                            icon={<IconShield />}
                            title="Sécurité Numérique"
                            text="Offrir une technologie saine, sans onde, ni écran, ni publicité ciblée."
                        />
                    </div>

                    {/* Extra Engagement list */}
                    <div className="mt-20 max-w-4xl mx-auto bg-white rounded-[3rem] p-8 md:p-12 shadow-sm border border-naaya-cream">
                        <h3 className="text-2xl font-bold font-sans text-naaya-dark mb-8 text-center">Un impact concret</h3>
                        <div className="grid md:grid-cols-2 gap-x-12 gap-y-6">
                            <div className="flex gap-4">
                                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-naaya-terracotta/10 flex items-center justify-center text-naaya-terracotta font-bold">1</span>
                                <p className="text-naaya-dark/80">Renforcer le lien social et intergénérationnel en écoutant à plusieurs.</p>
                            </div>
                            <div className="flex gap-4">
                                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-naaya-green/10 flex items-center justify-center text-naaya-green font-bold">2</span>
                                <p className="text-naaya-dark/80">Favoriser le multilinguisme et la découverte des langues.</p>
                            </div>
                            <div className="flex gap-4">
                                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-naaya-terracotta/10 flex items-center justify-center text-naaya-terracotta font-bold">3</span>
                                <p className="text-naaya-dark/80">Modèle économique circulaire et respectueux (pas de plastique jetable).</p>
                            </div>
                            <div className="flex gap-4">
                                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-naaya-green/10 flex items-center justify-center text-naaya-green font-bold">4</span>
                                <p className="text-naaya-dark/80">Une rémunération juste pour les artistes et conteurs.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-0 left-0 w-full h-20 bg-gradient-to-t from-white to-transparent"></div>
            </section>

            {/* --- SECTION 3: GENÈSE (Text centered) --- */}
            <section className="py-24 px-4 md:px-6 max-w-4xl mx-auto text-center">
                <div className="inline-block p-3 rounded-full bg-naaya-cream mb-8">
                    <span className="text-4xl">🌱</span>
                </div>
                <h2 className="naaya-h2-standard mb-8">La Genèse</h2>
                <div className="naaya-p-standard text-naaya-dark/80 space-y-6">
                    <p>
                        naaya est née de la rencontre d'une équipe passionnée d'entrepreneuriat, de technologie et, surtout, amoureuse de la richesse des cultures du monde.
                    </p>
                    <p>
                        Face au manque de diversité dans les contenus jeunesse et à l'omniprésence des écrans, nous avons lancé des années de recherche avec des parents, des conteurs et des enfants pour créer une solution unique.
                    </p>
                    <p className="font-medium text-naaya-dark">
                        Notre ambition est simple : redonner vie aux traditions orales dans un format moderne, familial et accessible à tous.
                    </p>
                </div>
            </section>


            {/* --- SECTION 4: TEAM --- */}
            <section className="py-24 px-4 md:px-6 bg-white border-t border-naaya-cream/30">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="naaya-h2-standard mb-6">L'Équipe</h2>
                        <p className="naaya-p-standard text-naaya-dark/70 max-w-2xl mx-auto">
                            Designers, ingénieurs, auteurs... nous travaillons main dans la main avec des conteurs et linguistes.
                        </p>
                    </div>

                    <div className="space-y-12 md:space-y-20">
                        <FounderCard
                            name="Christopher Nsiangani"
                            role="Fondateur & CEO"
                            description="Originaire de Kinshasa (RDC), Christopher est un Product Manager senior et surtout papa de deux enfants. C'est en cherchant des jouets reflétant sa culture qu'il a fait le constat d'un vide. 'naaya' est né de cette vision, mêlant 'Noah' et 'Ayah' (langues bantu). Il porte la vision stratégique et produit."
                            email="chris.nsiangani@my-naaya.com"
                            image={founderImg}
                        />
                        <FounderCard
                            name="Swen Ravelontsalama"
                            role="Co-fondateur & CMO"
                            description="Originaire de Madagascar, Swen est passionné par le marketing et la croissance. Marqué par les contes de son enfance, il voit en naaya un pont essentiel entre les générations. Il s'assure que chaque famille découvre la magie de ces récits oubliés."
                            email="swen.ravelontsalama@my-naaya.com"
                            image="https://blog.my-naaya.com/wp-content/uploads/2025/10/Swen-Ravelontsalama.webp"
                            reversed={true}
                        />
                    </div>
                </div>
            </section>

            {/* --- CTA SECTION --- */}
            <section className="py-32 px-4 md:px-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-naaya-terracotta">
                    {/* Overlay pattern */}
                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                </div>

                <div className="relative z-10 max-w-4xl mx-auto text-center text-white">
                    <h2 className="text-4xl md:text-6xl font-extrabold font-sans mb-8">Rejoignez l'aventure</h2>
                    <p className="text-xl md:text-2xl opacity-90 mb-12 max-w-2xl mx-auto leading-relaxed">
                        Soyez parmi les premiers à offrir ce voyage culturel à vos enfants.
                    </p>

                    <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
                        <a
                            href="#newsletter"
                            onClick={(e) => {
                                e.preventDefault();
                                document.getElementById('newsletter')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="bg-white text-naaya-terracotta px-12 py-5 rounded-full font-bold text-lg shadow-2xl hover:bg-naaya-cream hover:scale-105 transition-all w-full md:w-auto cursor-pointer"
                        >
                            S'inscrire sur la liste d'attente
                        </a>
                    </div>
                    <p className="mt-8 text-sm opacity-60">Rejoignez +500 parents pionniers</p>
                </div>
            </section>
        </div>
    );
};

export default NaayaUniversePage;
