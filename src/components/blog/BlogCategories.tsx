"use client";

import React from 'react';

const categories = [
    { name: "Développement de l'enfant" },
    { name: "Bien-être" },
    { name: "Éducation" },
];

interface BlogCategoriesProps {
    selectedCategory: string | null;
    onSelectCategory: (category: string | null) => void;
}

const BlogCategories: React.FC<BlogCategoriesProps> = ({ selectedCategory, onSelectCategory }) => {
    return (
        <section className="max-w-7xl mx-auto mb-16 md:mb-20">
            {/* Conteneur pour le défilement horizontal sur mobile, centré et wrappé sur desktop */}
            <div className="flex overflow-x-auto md:overflow-x-visible whitespace-nowrap md:whitespace-normal scrollbar-hide px-6 md:px-0 md:justify-center md:flex-wrap gap-3 pb-4">
                {categories.map((cat, index) => {
                    const isActive = selectedCategory === cat.name;
                    return (
                        <button
                            key={index}
                            onClick={() => onSelectCategory(isActive ? null : cat.name)}
                            className={`rounded-full px-4 py-2 text-sm md:text-base font-medium transition-colors duration-300 border ${isActive
                                ? 'bg-[#1a281f] text-white border-[#1a281f]'
                                : 'bg-white text-[#1a281f]/70 border-black/10 hover:border-[#1a281f]/30'
                                }`}
                        >
                            {cat.name}
                        </button>
                    );
                })}
            </div>
        </section>
    );
};

export default BlogCategories;
