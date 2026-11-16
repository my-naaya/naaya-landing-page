import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import type { BlogPost } from '@/data/blogArticles';

// ==========================================================
// BlogCard - Carte d'article éditoriale naaya
// Direction A : Style carnet illustré avec métadonnées claires
// ==========================================================

interface BlogCardProps {
    post: BlogPost;
    priority?: boolean;
}

const BlogCard: React.FC<BlogCardProps> = ({ post, priority = false }) => {
    return (
        <article className="flex flex-col bg-white rounded-3xl overflow-hidden border border-naaya-dark/10 shadow-sm hover:shadow-md transition-all duration-300 group hover:-translate-y-1">
            {/* Image avec étiquette de catégorie */}
            <Link
                href={`/blog/${post.slug}/`}
                className="relative aspect-[16/10] w-full overflow-hidden bg-naaya-cream/50 block"
                tabIndex={-1}
                aria-hidden="true"
            >
                <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    priority={priority}
                />
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3.5 py-1 rounded-full text-xs font-bold text-naaya-terracotta shadow-sm">
                    {post.category}
                </div>
            </Link>

            {/* Contenu textuel */}
            <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between gap-4">
                <div className="space-y-3">
                    {/* Date & Temps de lecture */}
                    <div className="flex items-center gap-4 text-xs font-semibold text-naaya-dark/60">
                        <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-naaya-terracotta" />
                            {post.date}
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-naaya-terracotta" />
                            {post.readTime}
                        </span>
                    </div>

                    {/* Titre */}
                    <h3 className="text-xl sm:text-2xl font-bold text-naaya-dark group-hover:text-naaya-terracotta transition-colors font-quicksand leading-snug">
                        <Link href={`/blog/${post.slug}/`}>
                            {post.title}
                        </Link>
                    </h3>

                    {/* Extrait */}
                    <p className="text-sm sm:text-base text-naaya-dark/75 leading-relaxed font-normal line-clamp-3">
                        {post.excerpt}
                    </p>
                </div>

                {/* Pied de carte : Auteur & Lien de lecture */}
                <div className="pt-4 border-t border-naaya-dark/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {post.author.avatar && (
                            <div className="relative w-7 h-7 rounded-full overflow-hidden border border-naaya-dark/10">
                                <Image
                                    src={post.author.avatar}
                                    alt={post.author.name}
                                    fill
                                    sizes="28px"
                                    className="object-cover"
                                />
                            </div>
                        )}
                        <span className="text-xs font-bold text-naaya-dark/70">
                            {post.author.name}
                        </span>
                    </div>

                    <Link
                        href={`/blog/${post.slug}/`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-naaya-terracotta group-hover:text-naaya-terracotta-dark transition-colors"
                        aria-label={`Lire l'article : ${post.title}`}
                    >
                        <span>Lire</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>
            </div>
        </article>
    );
};

export default BlogCard;
