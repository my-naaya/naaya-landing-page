"use client";

import React from 'react';
import BlogCard from './BlogCard';

// Interface décrivant la structure d'un article de blog
export interface BlogPostItem {
    id: number;
    title: string;
    excerpt: string;
    category: string;
    image: string;
    slug: string;
}

// Liste des articles rédigés par Naaya (vide pour le moment)
const BLOG_POSTS: BlogPostItem[] = [];

interface BlogListProps {
    selectedCategory: string | null;
}

const BlogList: React.FC<BlogListProps> = ({ selectedCategory }) => {
    const filteredPosts = selectedCategory
        ? BLOG_POSTS.filter(post => post.category === selectedCategory)
        : BLOG_POSTS;

    return (
        <section className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8 mb-24">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-naaya-dark font-heading">
                    {selectedCategory ? `Articles : ${selectedCategory}` : "Derniers articles"}
                </h2>
                <div className="h-px flex-1 bg-naaya-terracotta/20 mx-6 hidden sm:block"></div>
            </div>

            {filteredPosts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredPosts.map((post, index) => (
                        <BlogCard
                            key={post.id}
                            {...post}
                            priority={index === 0}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 px-6 bg-white/70 backdrop-blur-sm rounded-3xl border border-naaya-dark/5 shadow-sm max-w-2xl mx-auto">
                    <span className="text-4xl mb-4 block">✨</span>
                    <h3 className="text-2xl font-bold text-naaya-dark font-heading mb-2">
                        Les articles arrivent bientôt !
                    </h3>
                    <p className="text-naaya-dark/70 text-base leading-relaxed font-sans max-w-md mx-auto">
                        Nous préparons des histoires passionnantes, des conseils d'éveil audio et les coulisses de la création de naaya.
                    </p>
                </div>
            )}
        </section>
    );
};

export default BlogList;
