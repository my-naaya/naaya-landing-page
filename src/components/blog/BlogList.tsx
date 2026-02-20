"use client";

import React from 'react';
import BlogCard from './BlogCard';

// Données Mock pour l'instant (compatible export statique)
const BLOG_POSTS = [
    {
        id: 1,
        title: "Pourquoi l'audio sans écran est vital pour l'imaginaire ?",
        excerpt: "Dans un monde saturé d'images, redécouvrez comment l'écoute active stimule la créativité et apaise les enfants.",
        category: "Éducation",
        image: "https://my-naaya.com/assets/header-child.webp", // Placeholder existant
        slug: "pourquoi-audio-sans-ecran"
    },
    {
        id: 2,
        title: "Les coulisses de la fabrication de naaya",
        excerpt: "Voyage au cœur de notre atelier français où chaque conteuse est assemblée avec passion et matériaux durables.",
        category: "Made in France",
        image: "https://my-naaya.com/assets/header-child.webp",
        slug: "coulisses-fabrication-naaya"
    },
    {
        id: 3,
        title: "5 histoires pour s'endormir paisiblement",
        excerpt: "Notre sélection de contes doux et apaisants pour créer un rituel du coucher magique et serein.",
        category: "Histoires",
        image: "https://my-naaya.com/assets/header-child.webp",
        slug: "5-histoires-pour-dormir"
    },
    {
        id: 4,
        title: "Diversité : pourquoi les contes du monde comptent",
        excerpt: "Comment les histoires d'ailleurs ouvrent l'esprit de nos enfants et renforcent leur identité culturelle.",
        category: "Diversité",
        image: "https://my-naaya.com/assets/header-child.webp",
        slug: "diversite-contes-monde"
    },
    {
        id: 5,
        title: "Interview : La pédagogie Montessori et l'audio",
        excerpt: "Rencontre avec une éducatrice spécialisée qui nous explique les bienfaits de l'autonomie dans l'écoute.",
        category: "Éducation",
        image: "https://my-naaya.com/assets/header-child.webp",
        slug: "interview-montessori-audio"
    },
    {
        id: 6,
        title: "Notre engagement éco-responsable",
        excerpt: "De la conception à la réparation, découvrez comment naaya s'engage pour la planète de nos enfants.",
        category: "Valeurs",
        image: "https://my-naaya.com/assets/header-child.webp",
        slug: "engagement-eco-responsable"
    }
];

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
                <span className="text-naaya-terracotta font-bold text-sm uppercase tracking-wide hidden sm:block">Plus d'histoires</span>
            </div>

            {filteredPosts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredPosts.map((post, index) => (
                        <BlogCard
                            key={post.id}
                            {...post}
                            priority={index === 0} // LCP optimization pour la première image
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-white rounded-2xl border border-black/5 shadow-sm">
                    <p className="text-naaya-dark/60 text-lg font-medium">aucun article pour le moment</p>
                </div>
            )}
        </section>
    );
};

export default BlogList;
