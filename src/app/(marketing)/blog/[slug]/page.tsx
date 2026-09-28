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

// Dictionnaire des articles rédigés (vide par défaut en attendant vos propres articles)
const ARTICLES: Record<string, BlogPost> = {};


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
            canonical: `/blog/${slug}/`,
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
        <article className="min-h-screen bg-naaya-cream text-naaya-dark font-sans pt-8 md:pt-12 pb-24">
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
