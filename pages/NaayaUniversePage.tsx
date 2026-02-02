import React, { useEffect } from 'react';

// Composant pour les cartes "Piliers / Valeurs"
const ValueCard: React.FC<{ icon: string; title: string; text: string }> = ({ icon, title, text }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-naaya-cream text-center hover:shadow-md transition-shadow">
        <div className="text-4xl mb-4">{icon}</div>
        <h3 className="text-lg font-bold text-naaya-dark font-sans mb-2">{title}</h3>
        <p className="text-sm text-naaya-dark/70">{text}</p>
    </div>
);

// Composant pour les cartes "Fondateurs"
const FounderCard: React.FC<{
    name: string;
    role: string;
    description: string;
    email: string;
    image?: string;
}> = ({ name, role, description, email, image }) => (
    <div className="bg-white rounded-3xl overflow-hidden shadow-md flex flex-col md:flex-row items-stretch max-w-2xl mx-auto border border-naaya-cream">
        <div className="md:w-64 md:h-auto bg-naaya-cream flex-shrink-0 relative flex items-center justify-center p-4">
            {/* Placeholder ou image réelle si fournie */}
            {image ? (
                <img src={image} alt={name} className="w-full max-w-[70%] md:max-w-full h-full object-contain object-top rounded-2xl" />
            ) : (
                <div className="text-6xl absolute inset-0 flex items-center justify-center">👨🏾‍💻</div>
            )}
        </div>
        <div className="p-6 md:p-8 flex-grow flex flex-col justify-center">
            <h4 className="text-2xl font-bold text-naaya-dark font-sans">{name}</h4>
            <p className="text-naaya-terracotta font-bold text-sm uppercase tracking-wide mb-4">{role}</p>
            <p className="text-naaya-dark/70 text-sm mb-6 leading-relaxed">{description}</p>
            <a href={`mailto:${email}`} className="text-naaya-dark font-medium underline text-sm hover:text-naaya-terracotta">
                {email}
            </a>
        </div>
    </div>
);

const NaayaUniversePage: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-naaya-cream/30">
            {/* HERO SECTION */}
            <div className="bg-naaya-dark text-naaya-cream py-20 md:py-32 px-4 text-left md:text-center relative overflow-hidden">
                {/* Shapes décoratifs */}
                <div className="absolute top-0 left-0 w-64 h-64 bg-naaya-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-80 h-80 bg-naaya-green rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-x-1/2 translate-y-1/2"></div>

                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-5xl md:text-7xl font-bold font-sans mb-6 tracking-tight">
                        L'univers de <span className="text-naaya-terracotta">naaya</span>
                    </h1>
                    <p className="text-xl md:text-2xl font-medium leading-relaxed opacity-90">
                        Offrir aux enfants un voyage culturel sans écran,<br className="hidden md:block" />
                        à travers la voix, l’écoute et l’imaginaire.
                    </p>
                </div>
            </div>

            {/* SECTION: POURQUOI NAAYA ? */}
            <section className="py-20 px-4 md:px-6 max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div className="order-2 md:order-1">
                        <div className="bg-naaya-terracotta/10 rounded-[3rem] p-8 md:p-12 relative">
                            <span className="text-6xl absolute top-4 left-4 opacity-20 text-naaya-terracotta">❝</span>
                            <blockquote className="text-2xl md:text-3xl font-bold text-naaya-dark font-sans leading-tight relative z-10 text-center md:text-left">
                                Chaque enfant mérite de se reconnaître dans les histoires qu’il écoute. <br />
                                <span className="text-naaya-terracotta">Chaque culture mérite d’être racontée avec respect et tendresse.</span>
                            </blockquote>
                        </div>
                    </div>
                    <div className="order-1 md:order-2 space-y-6 text-base md:text-lg text-naaya-dark/80">
                        <h2 className="text-3xl font-bold text-naaya-dark font-sans">Pourquoi naaya ?</h2>
                        <p>
                            Le constat est simple : trop d'enfants grandissent sans histoires qui leur ressemblent vraiment, souvent captifs des écrans et déconnectés de leurs racines culturelles.
                        </p>
                        <p>
                            Nous avons imaginé <strong>une boîte à histoires sans onde ni distraction visuelle</strong>, entièrement centrée sur la voix. Car c'est la voix qui raconte, qui relie et qui transmet.
                        </p>
                        <p>
                            naaya est une invitation aux familles pour <strong>découvrir, créer et partager</strong> des récits inspirés des cultures du monde, célébrant l'héritage, l'inclusion et la créativité.
                        </p>
                    </div>
                </div>
            </section>

            {/* SECTION: NOS ENGAGEMENTS */}
            <section className="bg-white py-20 px-4 md:px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="text-left md:text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark font-sans mb-6">Notre Engagement</h2>
                        <p className="text-naaya-dark/70 text-base md:text-lg max-w-2xl mx-auto">
                            Plus qu'un jouet, naaya est un projet de société qui vise à bâtir des ponts entre les cultures et les générations.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            "Renforcer le lien social et intergénérationnel",
                            "Promouvoir la diversité culturelle et l’inclusion",
                            "Créer des contenus adaptés à chaque âge",
                            "Collaborer avec des conteurs et linguistes natifs",
                            "Favoriser le multilinguisme (langues du monde)",
                            "Concevoir des produits durables et réparables",
                            "Réduire l’impact environnemental (modèle circulaire)",
                            "Technologie respectueuse sans onde ni écran"
                        ].map((item, idx) => (
                            <div key={idx} className="flex items-start gap-4 p-4 rounded-xl border border-naaya-cream/50 bg-naaya-cream/10 hover:bg-naaya-cream/20 transition-colors">
                                <span className="text-naaya-green text-xl">🌿</span>
                                <span className="text-naaya-dark font-medium opacity-90">{item}</span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 text-center bg-naaya-dark text-naaya-cream p-6 rounded-2xl max-w-3xl mx-auto shadow-lg">
                        <p className="font-medium text-base md:text-lg">✨ Une bulle préservée, sans onde ni écran, pour laisser libre cours à l'imaginaire.</p>
                    </div>
                </div>
            </section>

            {/* SECTION: NOTRE HISTOIRE */}
            <section className="py-20 px-4 md:px-6 max-w-4xl mx-auto text-left md:text-center space-y-8">
                <span className="bg-naaya-terracotta/10 text-naaya-terracotta px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider">Genèse</span>
                <h2 className="text-3xl md:text-5xl font-bold text-naaya-dark font-sans">Notre Histoire</h2>
                <div className="prose prose-base md:prose-lg mx-auto text-naaya-dark/80">
                    <p>
                        naaya est née de la rencontre d'une équipe passionnée d'entrepreneuriat, de technologie et, surtout, amoureuse de la richesse des cultures du monde.
                    </p>
                    <p>
                        Face au manque de diversité dans les contenus jeunesse et à l'omniprésence des écrans, nous avons lancé des années de recherche avec des parents, des conteurs et des enfants.
                    </p>
                    <p>
                        Le résultat ? Une boîte simple en apparence, mais puissante par ses histoires. Notre ambition est de <strong>redonner vie aux traditions orales</strong> dans un format moderne, familial et accessible à tous.
                    </p>
                </div>
            </section>

            {/* SECTION: NOS OBJECTIFS (Piliers) */}
            <section className="bg-naaya-cream py-20 px-4 md:px-6">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl font-bold text-naaya-dark font-sans text-center mb-12">Nos 4 Piliers Fondateurs</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <ValueCard
                            icon="🌍"
                            title="Diversité Culturelle"
                            text="Célébrer et partager la richesse des cultures africaines et du monde."
                        />
                        <ValueCard
                            icon="🌱"
                            title="Durabilité"
                            text="Concevoir des produits éco-conçus et respectueux de l’environnement."
                        />
                        <ValueCard
                            icon="🤝"
                            title="Inclusion"
                            text="Créer des contenus accessibles où chaque enfant peut se reconnaître."
                        />
                        <ValueCard
                            icon="🛡️"
                            title="Sécurité Numérique"
                            text="Offrir une technologie saine, sans onde, ni écran, ni publicité."
                        />
                    </div>

                    <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-12 text-sm leading-relaxed opacity-80 max-w-5xl mx-auto">
                        <div>
                            <h4 className="font-bold text-naaya-dark text-lg mb-2">Impact Social</h4>
                            <p>Nous œuvrons pour l'égalité des chances dès le plus jeune âge, en réduisant les préjugés et en valorisant des auteurs issus de la diversité, souvent sous-représentés dans l'édition jeunesse classique.</p>
                        </div>
                        <div>
                            <h4 className="font-bold text-naaya-dark text-lg mb-2">Impact Environnemental</h4>
                            <p>Notre chaîne de valeur privilégie les matériaux biosourcés, la production en circuit court et la réparabilité. Nous voulons des produits sains pour les familles et pour la planète.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION: EQUIPE & FONDATEURS */}
            <section className="py-20 px-4 md:px-6 bg-white">
                <div className="max-w-6xl mx-auto">
                    <div className="text-left md:text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark font-sans mb-6">L'Équipe</h2>
                        <p className="text-naaya-dark/70 text-base md:text-lg max-w-3xl mx-auto">
                            Une équipe multiculturelle composée de designers, ingénieurs, auteurs et spécialistes de l’éducation, travaillant main dans la main avec des conteurs, linguistes et experts culturels.
                        </p>
                    </div>

                    <div className="space-y-8">
                        <FounderCard
                            name="Christopher Nsiangani"
                            role="Fondateur & CEO"
                            description="Originaire de Kinshasa (RDC), Christopher est un Product Owner senior et surtout papa de deux enfants. C'est en cherchant des jouets reflétant sa culture qu'il a fait le constat d'un vide. 'naaya' est né de cette vision, mêlant 'Noah' et 'Ayah' (langues bantu). Il porte la vision stratégique et produit."
                            email="chris.nsiangani@my-naaya.com"
                            image="/assets/christopher-nsiangani.webp" // Assurez-vous que cette image existe ou sera ajoutée
                        />
                        <FounderCard
                            name="Swen Ravelontsalama"
                            role="Co-fondateur & CMO"
                            description="Originaire de Madagascar, Swen est passionné par le marketing et la croissance. Marqué par les contes de son enfance, il voit en naaya un pont essentiel entre les générations. Il s'assure que chaque famille découvre la magie de ces récits oubliés."
                            email="swen.ravelontsalama@my-naaya.com"
                            image="https://blog.my-naaya.com/wp-content/uploads/2025/10/Swen-Ravelontsalama.webp"
                        />
                    </div>
                </div>
            </section>

            {/* CTA FINAL */}
            <section className="bg-naaya-terracotta text-white py-24 text-left md:text-center px-4">
                <div className="max-w-4xl mx-auto space-y-8">
                    <h2 className="text-4xl md:text-5xl font-bold font-sans">Rejoignez l'aventure naaya</h2>
                    <p className="text-xl opacity-90 max-w-2xl mx-auto">
                        Soyez parmi les premiers à offrir ce voyage culturel à vos enfants.
                        Inscrivez-vous sur notre liste d'attente pour être informé du lancement.
                    </p>
                    <a
                        href="https://blog.my-naaya.com/#precommande"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-white text-naaya-terracotta px-12 py-5 rounded-full font-bold text-lg shadow-xl hover:bg-naaya-cream hover:scale-105 transition-all w-full md:w-auto"
                    >
                        S'inscrire sur la liste d'attente
                    </a>
                </div>
            </section>
        </div>
    );
};

export default NaayaUniversePage;
