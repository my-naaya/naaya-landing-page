"use client";

import React from 'react';
import { BLOG_CATEGORIES } from '@/data/blogArticles';

// ==========================================================
// BlogCategories - Sélecteur des 5 thématiques éditoriales
// Direction A : style carnet avec filtres pilules et cartes descriptives
// ==========================================================

interface BlogCategoriesProps {
    selectedCategory: string | null;
    onSelectCategory: (category: string | null) => void;
}

const BlogCategories: React.FC<BlogCategoriesProps> = ({
    selectedCategory,
    onSelectCategory,
}) => {
    return (
        <section className="max-w-7xl mx-auto mb-12 md:mb-16 px-6 sm:px-8">
            {/* Version Mobile : Menu horizontal défilant avec pilules tactiles */}
            <div className="flex md:hidden overflow-x-auto whitespace-nowrap scrollbar-hide gap-2.5 pb-2 -mx-2 px-2">
                <button
                    type="button"
                    onClick={() => onSelectCategory(null)}
                    className={`rounded-full px-4 py-2 text-sm font-bold transition-all border flex items-center gap-2 ${
                        selectedCategory === null
                            ? 'bg-naaya-dark text-white border-naaya-dark shadow-sm'
                            : 'bg-white text-naaya-dark/80 border-naaya-dark/10 hover:border-naaya-dark/30'
                    }`}
                >
                    <span>✨</span>
                    <span>Toutes les lectures</span>
                </button>

                {BLOG_CATEGORIES.map((cat) => {
                    const isActive = selectedCategory === cat.name;
                    return (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => onSelectCategory(isActive ? null : cat.name)}
                            className={`rounded-full px-4 py-2 text-sm font-bold transition-all border flex items-center gap-2 ${
                                isActive
                                    ? 'bg-naaya-terracotta text-white border-naaya-terracotta shadow-sm'
                                    : 'bg-white text-naaya-dark/80 border-naaya-dark/10 hover:border-naaya-terracotta/40'
                            }`}
                        >
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                        </button>
                    );
                })}
            </div>

            {/* Version Desktop : Grille de 5 univers thématiques façon carnet de voyage */}
            <div className="hidden md:grid md:grid-cols-5 gap-4">
                {BLOG_CATEGORIES.map((cat) => {
                    const isActive = selectedCategory === cat.name;
                    return (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => onSelectCategory(isActive ? null : cat.name)}
                            className={`group relative p-5 rounded-2xl border-2 transition-all duration-300 text-left flex flex-col justify-between bg-white ${
                                isActive
                                    ? 'border-naaya-terracotta shadow-md bg-white'
                                    : 'border-naaya-dark/5 hover:border-naaya-terracotta/30 hover:shadow-sm'
                            }`}
                        >
                            <div>
                                <div
                                    className={`w-12 h-12 mb-3 rounded-full flex items-center justify-center text-2xl group-hover:scale-105 transition-transform ${cat.badgeBg}`}
                                >
                                    {cat.icon}
                                </div>
                                <h3 className="text-base font-bold text-naaya-dark mb-1 font-quicksand leading-snug">
                                    {cat.name}
                                </h3>
                                <p className="text-xs text-naaya-dark/70 font-normal leading-relaxed line-clamp-3">
                                    {cat.description}
                                </p>
                            </div>

                            <div className="mt-4 pt-2 border-t border-naaya-dark/5 flex items-center justify-between text-xs font-bold text-naaya-terracotta">
                                <span>{isActive ? 'Sélectionné' : 'Explorer'}</span>
                                <span className="group-hover:translate-x-1 transition-transform">→</span>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Bouton pour réinitialiser le filtre en desktop si un filtre est actif */}
            {selectedCategory && (
                <div className="hidden md:flex justify-end mt-4">
                    <button
                        type="button"
                        onClick={() => onSelectCategory(null)}
                        className="text-xs font-bold text-naaya-terracotta hover:text-naaya-terracotta-dark underline underline-offset-4"
                    >
                        Afficher toutes les thématiques (5 articles)
                    </button>
                </div>
            )}
        </section>
    );
};

export default BlogCategories;
