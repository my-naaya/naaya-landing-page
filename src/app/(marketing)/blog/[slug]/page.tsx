import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, Calendar, Share2, Sparkles, BookOpen } from 'lucide-react';

// ==========================================================
// Base de données des articles de blog Naaya
// Permet la pré-génération statique (SSG) et le rendu dynamique (ISR)
// ==========================================================
interface BlogPost {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    image: string;
    date: string;
    readTime: string;
    content: {
        intro: string;
        sections: { title: string; paragraphs: string[] }[];
        conclusion: string;
    };
}

const ARTICLES: Record<string, BlogPost> = {
    'pourquoi-audio-sans-ecran': {
        id: 1,
        slug: 'pourquoi-audio-sans-ecran',
        title: "Pourquoi l'audio sans écran est vital pour l'imaginaire ?",
        excerpt: "Dans un monde saturé d'images, redécouvrez comment l'écoute active stimule la créativité et apaise les enfants.",
        category: 'Éducation',
        image: 'https://my-naaya.com/assets/header-child.webp',
        date: '15 Mai 2026',
        readTime: '4 min',
        content: {
            intro: "À l'ère où les écrans captent l'attention des tout-petits dès leur plus jeune âge, les pédiatres et spécialistes du développement infantile s'accordent sur un constat : l'image passive bride l'imaginaire. L'écoute audio, au contraire, constitue une véritable gymnastique créative pour le cerveau des enfants.",
            sections: [
                {
                    title: "La magie de l'écoute active",
                    paragraphs: [
                        "Lorsqu'un enfant écoute une histoire sans support visuel imposé, son esprit doit créer ses propres images mentales. Un dragon n'a pas la couleur choisie par un animateur 3D : il a la couleur, la taille et le rugissement que l'enfant invente dans sa tête.",
                        "Cette construction mentale renforce les connexions neuronales liées à l'empathie, au vocabulaire et à la compréhension narrative bien plus efficacement qu'un dessin animé sur tablette."
                    ]
                },
                {
                    title: "Un retour au calme naturel",
                    paragraphs: [
                        "La lumière bleue émise par les écrans bloque la sécrétion de mélatonine, l'hormone du sommeil. L'audio permet un rituel du soir apaisant, sans surexcitation visuelle.",
                        "En écoutant un conte doux avant de s'endormir, l'enfant s'apaise, son rythme cardiaque ralentit et il glisse sereinement vers un sommeil réparateur."
                    ]
                }
            ],
            conclusion: "Avec naaya, nous avons voulu réconcilier technologie et bienveillance en offrant aux enfants un objet robuste, beau et sans aucune onde en lecture, pour faire voyager leur esprit en toute sécurité."
        }
    },
    'coulisses-fabrication-naaya': {
        id: 2,
        slug: 'coulisses-fabrication-naaya',
        title: "Les coulisses de la fabrication de naaya",
        excerpt: "Voyage au cœur de notre atelier français où chaque conteuse est assemblée avec passion et matériaux durables.",
        category: 'Made in France',
        image: 'https://my-naaya.com/assets/header-child.webp',
        date: '28 Mai 2026',
        readTime: '5 min',
        content: {
            intro: "Fabriquer un jouet électronique en France relève aujourd'hui d'un choix engagé et audacieux. Dès le premier jour, nous avons refusé la délocalisation pour privilégier l'économie locale et l'insertion sociale.",
            sections: [
                {
                    title: "Un partenariat solidaire avec un ESAT",
                    paragraphs: [
                        "Chaque conteuse naaya est assemblée à la main dans un Établissement et Service d'Aide par le Travail (ESAT) situé dans la région des Hauts-de-France.",
                        "Ce partenariat offre un travail valorisant à des artisans en situation de handicap, tout en garantissant un contrôle qualité unitaire extrêmement rigoureux sur chaque appareil qui sort de l'atelier."
                    ]
                },
                {
                    title: "Des matériaux bio-sourcés et réparables",
                    paragraphs: [
                        "La coque de naaya associe des polymères végétaux et du lin normand, offrant à la fois robustesse et douceur au toucher.",
                        "Contrairement aux jouets jetables, l'architecture interne est 100% démontable sans outil spécifique pour permettre une réparabilité à vie."
                    ]
                }
            ],
            conclusion: "Acheter naaya, c'est encourager une industrie française plus humaine, respectueuse de notre planète et de nos emplois."
        }
    },
    '5-histoires-pour-dormir': {
        id: 3,
        slug: '5-histoires-pour-dormir',
        title: "5 histoires pour s'endormir paisiblement",
        excerpt: "Notre sélection de contes doux et apaisants pour créer un rituel du coucher magique et serein.",
        category: 'Histoires',
        image: 'https://my-naaya.com/assets/header-child.webp',
        date: '10 Juin 2026',
        readTime: '3 min',
        content: {
            intro: "Le coucher peut parfois se transformer en moment de négociation ou d'angoisse pour les enfants comme pour les parents. Une histoire bien choisie transforme ce moment en un rendez-vous attendu et réconfortant.",
            sections: [
                {
                    title: "1. La Légende du Baobab Sacré",
                    paragraphs: [
                        "Un conte initiatique venu d'Afrique de l'Ouest où le vent murmure aux branches du grand baobab pour rassurer les petits animaux de la savane.",
                        "Une bande sonore immersive bercée par les sons de la kora et le chant des grillons."
                    ]
                },
                {
                    title: "2. Le Nuage qui Voulait Se Reposer",
                    paragraphs: [
                        "L'épopée d'un petit nuage cotonneux traversant le ciel au crépuscule pour trouver la montagne la plus douce où s'endormir.",
                        "Idéal pour apprendre aux enfants la respiration lente et le relâchement musculaire."
                    ]
                }
            ],
            conclusion: "Retrouvez tous ces récits et bien d'autres directement sur votre boîte à histoires naaya."
        }
    },
    'diversite-contes-monde': {
        id: 4,
        slug: 'diversite-contes-monde',
        title: "Diversité : pourquoi les contes du monde comptent",
        excerpt: "Comment les histoires d'ailleurs ouvrent l'esprit de nos enfants et renforcent leur identité culturelle.",
        category: 'Diversité',
        image: 'https://my-naaya.com/assets/header-child.webp',
        date: '24 Juin 2026',
        readTime: '4 min',
        content: {
            intro: "Les contes traditionnels sont des fenêtres ouvertes sur l'âme des civilisations. Permettre aux enfants d'entendre des récits issus d'Asie, d'Afrique, d'Océanie et des Amériques forge leur tolérance dès le plus jeune âge.",
            sections: [
                {
                    title: "Se reconnaître dans les personnages",
                    paragraphs: [
                        "Chaque enfant mérite de se voir comme le héros d'une grande quête. En valorisant des personnages de toutes origines, naaya donne à chaque enfant la certitude que son héritage a une valeur universelle.",
                        "Pour les familles multiculturelles, c'est aussi un pont précieux pour transmettre une langue ou des coutumes familiales."
                    ]
                }
            ],
            conclusion: "Célébrer la diversité par le récit, c'est préparer la nouvelle génération à construire un monde plus fraternel."
        }
    },
    'interview-montessori-audio': {
        id: 5,
        slug: 'interview-montessori-audio',
        title: "Interview : La pédagogie Montessori et l'audio",
        excerpt: "Rencontre avec une éducatrice spécialisée qui nous explique les bienfaits de l'autonomie dans l'écoute.",
        category: 'Éducation',
        image: 'https://my-naaya.com/assets/header-child.webp',
        date: '12 Juillet 2026',
        readTime: '6 min',
        content: {
            intro: "« Aide-moi à faire seul » : ce principe fondateur de Maria Montessori s'applique parfaitement à l'écoute d'histoires lorsque l'appareil est conçu à hauteur d'enfant.",
            sections: [
                {
                    title: "L'autonomie sans risque numérique",
                    paragraphs: [
                        "Donner un écran à un enfant, c'est risquer un clic accidentel, des publicités inadaptées ou une addiction précoce. Avec un bouton rotatif et des pictogrammes tactiles, l'enfant navigue seul et en toute autonomie dans sa bibliothèque.",
                        "Cette maîtrise renforce sa confiance en lui et structure son rapport au temps."
                    ]
                }
            ],
            conclusion: "Une belle démonstration de la philosophie Montessori appliquée aux objets du quotidien."
        }
    },
    'engagement-eco-responsable': {
        id: 6,
        slug: 'engagement-eco-responsable',
        title: "Notre engagement éco-responsable",
        excerpt: "De la conception à la réparation, découvrez comment naaya s'engage pour la planète de nos enfants.",
        category: 'Valeurs',
        image: 'https://my-naaya.com/assets/header-child.webp',
        date: '3 Août 2026',
        readTime: '4 min',
        content: {
            intro: "Nous refusons la société du jetable. naaya a été pensée pour être transmise entre frères et sœurs, puis à la génération suivante.",
            sections: [
                {
                    title: "L'éco-conception de A à Z",
                    paragraphs: [
                        "Zéro colle toxique, zéro emballage plastique superflu : notre packaging en carton recyclé se transforme en décor de jeu pour donner une seconde vie au carton.",
                        "Chaque pièce détachée est disponible sur notre site pour encourager la réparation plutôt que le remplacement."
                    ]
                }
            ],
            conclusion: "Bâtissons ensemble un monde conscient où la technologie prend soin du vivant."
        }
    }
};

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
    return Object.keys(ARTICLES).map((slug) => ({ slug }));
}

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const article = ARTICLES[slug];

    if (!article) {
        return {
            title: "Article de Blog | naaya",
            robots: { index: false, follow: false },
        };
    }

    return {
        title: `${article.title} | Le Journal de naaya`,
        description: article.excerpt,
        alternates: {
            canonical: `/blog/${slug}`,
        },
        openGraph: {
            title: article.title,
            description: article.excerpt,
            images: [{ url: article.image }],
            type: 'article',
        },
        robots: {
            index: true,
            follow: true,
        },
    };
}

export default async function BlogPostPage({ params }: PageProps) {
    const { slug } = await params;
    const article = ARTICLES[slug];

    if (!article) {
        notFound();
    }

    return (
        <article className="min-h-screen bg-naaya-cream text-naaya-dark font-sans pt-12 pb-24">
            {/* Navigation retour */}
            <div className="max-w-4xl mx-auto px-6 mb-8">
                <Link
                    href="/blog/"
                    className="inline-flex items-center gap-2 text-naaya-dark/70 hover:text-naaya-terracotta font-bold text-sm transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Retour à tous les articles
                </Link>
            </div>

            {/* En-tête de l'article */}
            <header className="max-w-4xl mx-auto px-6 mb-12">
                <div className="flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-wider text-naaya-terracotta mb-4">
                    <span className="bg-naaya-terracotta/10 px-3 py-1 rounded-full">{article.category}</span>
                    <span className="flex items-center gap-1 text-naaya-dark/60">
                        <Calendar className="w-3.5 h-3.5" />
                        {article.date}
                    </span>
                    <span className="flex items-center gap-1 text-naaya-dark/60">
                        <Clock className="w-3.5 h-3.5" />
                        {article.readTime} de lecture
                    </span>
                </div>

                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-naaya-dark font-heading leading-tight mb-6">
                    {article.title}
                </h1>

                <p className="text-lg md:text-xl text-naaya-dark/80 font-medium leading-relaxed">
                    {article.excerpt}
                </p>
            </header>

            {/* Image principale */}
            <div className="max-w-5xl mx-auto px-6 mb-16">
                <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                    <Image
                        src={article.image}
                        alt={article.title}
                        fill
                        sizes="(max-width: 1200px) 100vw, 1200px"
                        priority
                        className="object-cover"
                    />
                </div>
            </div>

            {/* Contenu de l'article */}
            <div className="max-w-3xl mx-auto px-6">
                <div className="prose prose-lg text-naaya-dark/90 leading-relaxed font-sans space-y-8">
                    <p className="text-xl font-medium leading-relaxed text-naaya-dark border-l-4 border-naaya-terracotta pl-6 py-2 bg-white/40 rounded-r-2xl">
                        {article.content.intro}
                    </p>

                    {article.content.sections.map((section, idx) => (
                        <div key={idx} className="space-y-4 pt-6">
                            <h2 className="text-2xl md:text-3xl font-bold font-heading text-naaya-dark">
                                {section.title}
                            </h2>
                            {section.paragraphs.map((p, pIdx) => (
                                <p key={pIdx} className="text-base md:text-lg leading-relaxed text-naaya-dark/80">
                                    {p}
                                </p>
                            ))}
                        </div>
                    ))}

                    <div className="bg-naaya-yellow/30 p-8 rounded-3xl border border-naaya-yellow/50 mt-12 space-y-3">
                        <h3 className="font-heading font-bold text-xl text-naaya-dark flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-naaya-terracotta" />
                            Le mot de naaya
                        </h3>
                        <p className="text-naaya-dark/80 italic text-base md:text-lg leading-relaxed">
                            "{article.content.conclusion}"
                        </p>
                    </div>
                </div>

                {/* Bloc d'action vers la boutique */}
                <div className="mt-16 p-8 md:p-12 bg-naaya-green rounded-3xl text-naaya-cream text-center relative overflow-hidden shadow-xl">
                    <div className="relative z-10 space-y-4 max-w-xl mx-auto">
                        <BookOpen className="w-12 h-12 text-naaya-yellow mx-auto" />
                        <h3 className="text-2xl md:text-3xl font-heading font-bold text-white">
                            Envie de faire voyager vos enfants sans écran ?
                        </h3>
                        <p className="text-naaya-cream/80 text-sm md:text-base">
                            Découvrez la boîte à histoires naaya et notre catalogue d'aventures du monde.
                        </p>
                        <div className="pt-2">
                            <Link
                                href="/boutique/"
                                className="inline-block px-8 py-4 bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white font-bold rounded-full transition-all shadow-lg hover:shadow-xl font-heading"
                            >
                                Explorer la Boutique
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}
