import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
    ArrowLeft,
    Clock,
    Calendar,
    Sparkles,
    BookOpen,
    ChevronRight,
    User,
    ExternalLink,
    ShieldCheck,
} from 'lucide-react';
import {
    getBlogPostBySlug,
    getAllBlogPostSlugs,
    BLOG_POSTS,
    type BlogPost,
} from '@/data/blogArticles';
import BlogCard from '@/components/blog/BlogCard';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

// ==========================================================
// Route dynamique d'article : /blog/[slug]/
// Rendu SSG / ISR avec maillage interne vers /boutique/ & sources externes certifiées
// ==========================================================

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
    return getAllBlogPostSlugs().map((slug) => ({ slug }));
}

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const article = getBlogPostBySlug(slug);

    if (!article) {
        return {
            title: 'Article introuvable | naaya',
            robots: { index: false, follow: false },
        };
    }

    const imageUrl = article.image.startsWith('http')
        ? article.image
        : `https://my-naaya.com${article.image}`;

    return {
        title: `${article.title} | Blog naaya`,
        description: article.excerpt,
        alternates: {
            canonical: `https://my-naaya.com/blog/${slug}/`,
        },
        openGraph: {
            title: article.title,
            description: article.excerpt,
            url: `https://my-naaya.com/blog/${slug}/`,
            siteName: 'naaya',
            locale: 'fr_FR',
            images: [
                {
                    url: imageUrl,
                    width: 1200,
                    height: 630,
                    alt: article.title,
                },
            ],
            type: 'article',
        },
        twitter: {
            card: 'summary_large_image',
            title: article.title,
            description: article.excerpt,
            images: [imageUrl],
        },
        robots: {
            index: true,
            follow: true,
        },
    };
}

// Fonction de rendu des liens internes et externes intégrés au texte
function renderRichText(text: string): React.ReactNode {
    const linkRegex = /\[([^\]]+)\]\(((?:\/|https?:\/\/)[^\s)]+)\)/g;
    const elements: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = linkRegex.exec(text)) !== null) {
        const [fullMatch, linkText, url] = match;
        const startIndex = match.index;

        if (startIndex > lastIndex) {
            elements.push(text.substring(lastIndex, startIndex));
        }

        const isExternal = url.startsWith('http');

        if (isExternal) {
            elements.push(
                <a
                    key={startIndex}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-naaya-terracotta underline decoration-naaya-terracotta/40 underline-offset-4 hover:decoration-naaya-terracotta transition-colors inline-flex items-center gap-1"
                >
                    <span>{linkText}</span>
                    <ExternalLink className="w-3 h-3 text-naaya-terracotta/70 inline-block" aria-hidden="true" />
                </a>
            );
        } else {
            elements.push(
                <Link
                    key={startIndex}
                    href={url}
                    className="font-bold text-naaya-terracotta underline decoration-naaya-terracotta/40 underline-offset-4 hover:decoration-naaya-terracotta transition-colors"
                >
                    {linkText}
                </Link>
            );
        }

        lastIndex = startIndex + fullMatch.length;
    }

    if (lastIndex < text.length) {
        elements.push(text.substring(lastIndex));
    }

    return elements.length > 0 ? elements : text;
}

export default async function BlogPostPage({ params }: PageProps) {
    const { slug } = await params;
    const article: BlogPost | undefined = getBlogPostBySlug(slug);

    if (!article) {
        notFound();
    }

    // Sélection d'articles complémentaires pour le maillage interne
    const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 2);

    const imageUrl = article.image.startsWith('http')
        ? article.image
        : `https://my-naaya.com${article.image}`;

    // Données structurées Schema.org BlogPosting
    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BlogPosting',
                '@id': `https://my-naaya.com/blog/${slug}/#article`,
                headline: article.title,
                description: article.excerpt,
                image: imageUrl,
                url: `https://my-naaya.com/blog/${slug}/`,
                datePublished: '2026-11-01',
                dateModified: '2026-11-16',
                author: {
                    '@type': 'Person',
                    name: article.author.name,
                    jobTitle: article.author.role,
                    image: article.author.avatar,
                },
                publisher: {
                    '@type': 'Organization',
                    name: 'naaya',
                    logo: {
                        '@type': 'ImageObject',
                        url: 'https://my-naaya.com/assets/logo-naaya.webp',
                    },
                },
                mainEntityOfPage: {
                    '@type': 'WebPage',
                    '@id': `https://my-naaya.com/blog/${slug}/`,
                },
                inLanguage: 'fr-FR',
            },
            {
                '@type': 'BreadcrumbList',
                '@id': `https://my-naaya.com/blog/${slug}/#breadcrumb`,
                itemListElement: [
                    {
                        '@type': 'ListItem',
                        position: 1,
                        name: 'Accueil',
                        item: 'https://my-naaya.com/',
                    },
                    {
                        '@type': 'ListItem',
                        position: 2,
                        name: 'Blog',
                        item: 'https://my-naaya.com/blog/',
                    },
                    {
                        '@type': 'ListItem',
                        position: 3,
                        name: article.title,
                        item: `https://my-naaya.com/blog/${slug}/`,
                    },
                ],
            },
        ],
    };

    return (
        <article className="min-h-screen bg-naaya-cream text-naaya-dark font-body pt-8 md:pt-12 pb-24">
            {/* Balisage JSON-LD Schema.org */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Fil d'Ariane & Navigation retour */}
            <div className="max-w-4xl mx-auto px-6 sm:px-8 mb-8">
                <nav
                    aria-label="Fil d'Ariane"
                    className="flex flex-wrap items-center gap-1.5 text-xs text-naaya-dark/60 mb-4"
                >
                    <Link href="/" className="hover:text-naaya-terracotta transition-colors">
                        Accueil
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <Link href="/blog/" className="hover:text-naaya-terracotta transition-colors">
                        Blog
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="text-naaya-dark/80 font-bold truncate max-w-[200px] sm:max-w-xs">
                        {article.category}
                    </span>
                </nav>

                <Link
                    href="/blog/"
                    className="inline-flex items-center gap-2 text-naaya-dark/70 hover:text-naaya-terracotta font-bold text-sm transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Retour à tous les articles du carnet
                </Link>
            </div>

            {/* En-tête de l'article */}
            <header className="max-w-4xl mx-auto px-6 sm:px-8 mb-10">
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider text-naaya-terracotta mb-4">
                    <span className="bg-naaya-terracotta/10 px-3 py-1 rounded-full">
                        {article.category}
                    </span>
                    <span className="flex items-center gap-1.5 text-naaya-dark/60 font-semibold normal-case">
                        <Calendar className="w-3.5 h-3.5 text-naaya-terracotta" />
                        {article.date}
                    </span>
                    <span className="flex items-center gap-1.5 text-naaya-dark/60 font-semibold normal-case">
                        <Clock className="w-3.5 h-3.5 text-naaya-terracotta" />
                        {article.readTime} de lecture
                    </span>
                </div>

                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-naaya-dark font-heading leading-tight mb-6">
                    {article.title}
                </h1>

                <p className="text-lg sm:text-xl text-naaya-dark/85 font-normal leading-relaxed">
                    {article.excerpt}
                </p>

                {/* Métadonnées Auteur */}
                <div className="mt-6 pt-6 border-t border-naaya-dark/10 flex items-center gap-3">
                    {article.author.avatar ? (
                        <div className="relative w-10 h-10 rounded-full overflow-hidden border border-naaya-dark/10">
                            <Image
                                src={article.author.avatar}
                                alt={article.author.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                            />
                        </div>
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-naaya-terracotta/10 flex items-center justify-center text-naaya-terracotta">
                            <User className="w-5 h-5" />
                        </div>
                    )}
                    <div>
                        <p className="text-sm font-bold text-naaya-dark">{article.author.name}</p>
                        <p className="text-xs text-naaya-dark/60">{article.author.role}</p>
                    </div>
                </div>
            </header>

            {/* Image principale */}
            <div className="max-w-5xl mx-auto px-6 sm:px-8 mb-12 sm:mb-16">
                <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden shadow-xl border-4 border-white">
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

            {/* Contenu textuel de l'article */}
            <div className="max-w-3xl mx-auto px-6 sm:px-8">
                <div className="space-y-8 text-naaya-dark/85 text-base sm:text-lg leading-relaxed font-body font-normal">
                    {/* Paragraphe d'introduction avec mise en valeur */}
                    <div className="text-lg sm:text-xl font-medium leading-relaxed text-naaya-dark border-l-4 border-naaya-terracotta pl-6 py-3 bg-white/60 rounded-r-2xl shadow-sm">
                        {renderRichText(article.content.intro)}
                    </div>

                    {/* Sections de contenu */}
                    {article.content.sections.map((section, idx) => (
                        <section key={idx} className="space-y-4 pt-6">
                            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-naaya-dark">
                                {section.title}
                            </h2>
                            {section.paragraphs.map((p, pIdx) => (
                                <p key={pIdx} className="leading-relaxed">
                                    {renderRichText(p)}
                                </p>
                            ))}
                        </section>
                    ))}

                    {/* Bloc "Le mot de naaya" */}
                    <div className="bg-naaya-yellow/60 p-8 rounded-3xl border border-naaya-coral-200 mt-12 space-y-3 shadow-sm">
                        <h3 className="font-heading font-bold text-xl text-naaya-dark flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-naaya-terracotta" />
                            Le mot de naaya
                        </h3>
                        <p className="text-naaya-dark/80 italic text-base sm:text-lg leading-relaxed">
                            &ldquo;{article.content.conclusion}&rdquo;
                        </p>
                    </div>

                    {/* Bloc "Sources & Références scientifiques" */}
                    {article.sources && article.sources.length > 0 && (
                        <div className="mt-14 p-6 sm:p-8 bg-white/80 backdrop-blur-sm rounded-3xl border border-naaya-dark/10 shadow-sm space-y-4">
                            <div className="flex items-center gap-2.5 text-naaya-dark">
                                <ShieldCheck className="w-5 h-5 text-naaya-terracotta flex-shrink-0" />
                                <h3 className="text-lg sm:text-xl font-bold font-heading">
                                    Sources scientifiques et références officielles
                                </h3>
                            </div>
                            <p className="text-xs sm:text-sm text-naaya-dark/70 font-normal leading-relaxed">
                                {"Les conseils et données partagés dans cet article s'appuient sur des travaux de recherche pédiatrique et des recommandations de santé publique :"}
                            </p>
                            <ul className="space-y-3 pt-2">
                                {article.sources.map((src, sIdx) => (
                                    <li
                                        key={sIdx}
                                        className="text-xs sm:text-sm text-naaya-dark/85 bg-naaya-cream/40 p-3.5 rounded-xl border border-naaya-dark/5"
                                    >
                                        <div className="flex flex-wrap items-baseline justify-between gap-1 mb-1">
                                            <span className="font-bold text-naaya-dark">
                                                {src.organization}
                                                {src.year ? ` (${src.year})` : ''}
                                            </span>
                                            <a
                                                href={src.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-bold text-naaya-terracotta hover:underline inline-flex items-center gap-1"
                                            >
                                                <span>{"Consulter l'étude"}</span>
                                                <ExternalLink className="w-3 h-3" />
                                            </a>
                                        </div>
                                        <p className="text-xs text-naaya-dark/70 font-medium">
                                            {src.title} : {src.description}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {/* Bloc d'action contextuel vers la boutique naaya (Money Page Link) */}
                <div className="mt-16 p-8 sm:p-12 bg-naaya-green rounded-3xl text-naaya-cream text-center relative overflow-hidden shadow-xl">
                    <div className="relative z-10 space-y-4 max-w-xl mx-auto">
                        <BookOpen className="w-12 h-12 text-naaya-yellow mx-auto" />
                        <h3 className="text-2xl sm:text-3xl font-heading font-bold text-white leading-tight">
                            {"Envie d'éloigner les écrans et de faire voyager vos enfants ?"}
                        </h3>
                        <p className="text-naaya-cream/80 text-sm sm:text-base leading-relaxed">
                            Découvrez notre boîte à histoires audio éco-conçue, sans ondes et sans écran, pensée pour célébrer la diversité culturelle et apaiser le rituel du coucher.
                        </p>
                        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                            <Link
                                href="/boutique/"
                                className={`${HAND_DRAWN_CTA_BASE} inline-flex items-center justify-center px-7 py-3.5 bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white font-bold shadow-lg hover:shadow-xl font-body text-sm uppercase tracking-wider`}
                            >
                                <HandDrawnPillOutline strokeColor="#fffce8" />
                                <span className="relative z-10">Découvrir la boutique naaya</span>
                            </Link>
                            {(article.categorySlug === 'rituel-du-coucher' || article.categorySlug === 'vie-sans-ecran') && (
                                <Link
                                    href="/boutique/age-3-5-ans/"
                                    className={`${HAND_DRAWN_CTA_BASE} inline-flex items-center justify-center px-6 py-3.5 bg-white/15 hover:bg-white/25 text-white font-bold font-body text-sm`}
                                >
                                    <HandDrawnPillOutline strokeColor="#fffce8" />
                                    <span className="relative z-10">Sélection 3-5 ans</span>
                                </Link>
                            )}
                            {(article.categorySlug === 'imagination-developpement' || article.categorySlug === 'histoires-contes-du-monde') && (
                                <Link
                                    href="/boutique/age-6-8-ans/"
                                    className={`${HAND_DRAWN_CTA_BASE} inline-flex items-center justify-center px-6 py-3.5 bg-white/15 hover:bg-white/25 text-white font-bold font-body text-sm`}
                                >
                                    <HandDrawnPillOutline strokeColor="#fffce8" />
                                    <span className="relative z-10">Sélection 6-8 ans</span>
                                </Link>
                            )}
                            {article.categorySlug === 'coulisses-naaya' && (
                                <Link
                                    href="/produits/boite-histoire-naaya/"
                                    className={`${HAND_DRAWN_CTA_BASE} inline-flex items-center justify-center px-6 py-3.5 bg-white/15 hover:bg-white/25 text-white font-bold font-body text-sm`}
                                >
                                    <HandDrawnPillOutline strokeColor="#fffce8" />
                                    <span className="relative z-10">Voir la fiche conteuse</span>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* Articles complémentaires (Maillage interne) */}
                {relatedPosts.length > 0 && (
                    <div className="mt-20 pt-12 border-t border-naaya-dark/10">
                        <h3 className="text-2xl font-bold font-heading text-naaya-dark mb-8 text-center sm:text-left">
                            Poursuivre la lecture dans le carnet
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {relatedPosts.map((post) => (
                                <BlogCard key={post.id} post={post} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </article>
    );
}
