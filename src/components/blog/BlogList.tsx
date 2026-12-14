"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Clock, ArrowRight, Sparkles } from 'lucide-react';
import BlogCard from './BlogCard';
import { BLOG_POSTS, BLOG_CATEGORIES, type BlogPost } from '@/data/blogArticles';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

// ==========================================================
// BlogList - Grille et Récit à la une
// Direction A : Mise en page asymétrique et éditoriale
// ==========================================================

interface BlogListProps {
    selectedCategory: string | null;
}

const BlogList: React.FC<BlogListProps> = ({ selectedCategory }) => {
    // Filtrage dynamique selon la catégorie sélectionnée
    const filteredPosts: BlogPost[] = selectedCategory
        ? BLOG_POSTS.filter((post) => post.category === selectedCategory)
        : BLOG_POSTS;

    // Récupération de l'article phare si aucun filtre n'est activé
    const featuredPost: BlogPost | undefined = !selectedCategory
        ? filteredPosts.find((post) => post.featured) || filteredPosts[0]
        : undefined;

    // Reste des articles à afficher dans la grille normale
    const regularPosts: BlogPost[] = !selectedCategory && featuredPost
        ? filteredPosts.filter((post) => post.id !== featuredPost.id)
        : filteredPosts;

    const currentCategoryInfo = selectedCategory
        ? BLOG_CATEGORIES.find((c) => c.name === selectedCategory)
        : null;

    return (
        <section className="max-w-7xl mx-auto px-6 sm:px-8 mb-20">
            {/* En-tête de section avec titre et séparateur */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-naaya-dark font-heading">
                        {selectedCategory ? `Dossiers : ${selectedCategory}` : 'À la une du carnet'}
                    </h2>
                    {currentCategoryInfo && (
                        <p className="text-sm text-naaya-dark/70 mt-1 max-w-xl font-normal">
                            {currentCategoryInfo.description}
                        </p>
                    )}
                </div>
                <div className="hidden sm:block h-px flex-1 bg-naaya-terracotta/20 ml-6" />
            </div>

            {/* 1. Article vedette (uniquement si aucune catégorie n'est filtrée) */}
            {featuredPost && (
                <div className="mb-12 bg-white rounded-3xl overflow-hidden border-2 border-naaya-terracotta/20 shadow-lg hover:shadow-xl transition-all duration-300 group">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                        {/* Image vedette */}
                        <Link
                            href={`/blog/${featuredPost.slug}/`}
                            className="relative lg:col-span-7 aspect-[16/10] lg:aspect-auto min-h-[280px] sm:min-h-[360px] overflow-hidden block"
                            tabIndex={-1}
                            aria-hidden="true"
                        >
                            <Image
                                src={featuredPost.image}
                                alt={featuredPost.title}
                                fill
                                priority
                                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                sizes="(max-width: 1024px) 100vw, 60vw"
                            />
                            <div className="absolute top-4 left-4 bg-naaya-terracotta text-white px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide shadow-md flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Article phare</span>
                            </div>
                        </Link>

                        {/* Contenu vedette */}
                        <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between gap-6 bg-gradient-to-b from-white to-naaya-cream/30">
                            <div className="space-y-4">
                                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-naaya-dark/60">
                                    <span className="bg-naaya-cream px-3 py-1 rounded-full text-naaya-terracotta font-bold border border-naaya-terracotta/20">
                                        {featuredPost.category}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5 text-naaya-terracotta" />
                                        {featuredPost.date}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5 text-naaya-terracotta" />
                                        {featuredPost.readTime}
                                    </span>
                                </div>

                                <h3 className="text-2xl sm:text-3xl font-extrabold text-naaya-dark group-hover:text-naaya-terracotta transition-colors font-heading leading-tight">
                                    <Link href={`/blog/${featuredPost.slug}/`}>
                                        {featuredPost.title}
                                    </Link>
                                </h3>

                                <p className="text-base text-naaya-dark/80 leading-relaxed font-normal">
                                    {featuredPost.excerpt}
                                </p>
                            </div>

                            <div className="pt-4 border-t border-naaya-dark/10 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    {featuredPost.author.avatar && (
                                        <div className="relative w-9 h-9 rounded-full overflow-hidden border border-naaya-dark/10">
                                            <Image
                                                src={featuredPost.author.avatar}
                                                alt={featuredPost.author.name}
                                                fill
                                                sizes="36px"
                                                className="object-cover"
                                            />
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-xs font-bold text-naaya-dark">
                                            {featuredPost.author.name}
                                        </p>
                                        <p className="text-[11px] text-naaya-dark/60">
                                            {featuredPost.author.role}
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    href={`/blog/${featuredPost.slug}/`}
                                    className={`${HAND_DRAWN_CTA_BASE} gap-2 px-5 py-2.5 bg-naaya-terracotta hover:bg-naaya-terracotta-dark text-white font-bold text-xs sm:text-sm font-body`}
                                >
                                    <HandDrawnPillOutline />
                                    <span className="relative z-10">Lire le dossier</span>
                                    <ArrowRight className="relative z-10 w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 2. Titre intermédiaire si nous avons d'autres articles */}
            {!selectedCategory && regularPosts.length > 0 && (
                <div className="flex items-center justify-between gap-4 mb-8">
                    <h3 className="text-xl sm:text-2xl font-bold text-naaya-dark font-heading">
                        Tous les récits et conseils
                    </h3>
                    <div className="h-px flex-1 bg-naaya-terracotta/20" />
                </div>
            )}

            {/* 3. Grille des articles */}
            {regularPosts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                    {regularPosts.map((post) => (
                        <BlogCard key={post.id} post={post} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 px-6 bg-white/70 backdrop-blur-sm rounded-3xl border border-naaya-dark/5 shadow-sm max-w-xl mx-auto">
                    <span className="text-4xl mb-4 block">✨</span>
                    <h3 className="text-xl font-bold text-naaya-dark font-heading mb-2">
                        Aucun article dans cette thématique pour le moment
                    </h3>
                    <p className="text-naaya-dark/70 text-sm leading-relaxed font-normal">
                        {"Nos rédacteurs peaufinent de nouveaux récits. En attendant, explorez nos autres thématiques d'éveil sans écran."}
                    </p>
                </div>
            )}
        </section>
    );
};

export default BlogList;
