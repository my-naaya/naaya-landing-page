"use client";

import React from 'react';

const categories = [
    { name: "Développement de l'enfant", description: "Grandir en confiance", color: "bg-blue-100", iconColor: "text-blue-600", icon: "🌱" },
    { name: "Bien-être", description: "Sérénité au quotidien", color: "bg-orange-100", iconColor: "text-orange-600", icon: "🧘‍♀️" },
    { name: "Éducation", description: "Apprendre en jouant", color: "bg-green-100", iconColor: "text-green-600", icon: "📚" },
];

interface BlogCategoriesProps {
    selectedCategory: string | null;
    onSelectCategory: (category: string | null) => void;
}

const BlogCategories: React.FC<BlogCategoriesProps> = ({ selectedCategory, onSelectCategory }) => {
    return (
        <section className="max-w-7xl mx-auto mb-16 md:mb-20">
            {/* Version Mobile: Menu horizontal défilant avec pilules */}
            <div className="flex md:hidden overflow-x-auto whitespace-nowrap scrollbar-hide px-6 gap-3 pb-4">
                {categories.map((cat, index) => {
                    const isActive = selectedCategory === cat.name;
                    return (
                        <button
                            key={index}
                            onClick={() => onSelectCategory(isActive ? null : cat.name)}
                            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 border flex items-center gap-2 ${isActive
                                    ? 'bg-[#1a281f] text-white border-[#1a281f]'
                                    : 'bg-white text-[#1a281f]/70 border-black/10 hover:border-[#1a281f]/30'
                                }`}
                        >
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                        </button>
                    );
                })}
            </div>

            {/* Version Desktop: Affichage classique centré avec icônes et descriptions */}
            <div className="hidden md:flex flex-wrap justify-center gap-8 px-6">
                {categories.map((cat, index) => {
                    const isActive = selectedCategory === cat.name;
                    return (
                        <button
                            key={index}
                            onClick={() => onSelectCategory(isActive ? null : cat.name)}
                            className={`group relative bg-white p-6 rounded-2xl shadow-sm hover:shadow-md border-2 transition-all duration-300 text-center flex flex-col items-center w-72 ${isActive ? 'border-naaya-terracotta' : 'border-transparent hover:border-naaya-terracotta/30'
                                }`}
                        >
                            <div className={`w-12 h-12 md:w-16 md:h-16 mb-4 rounded-full ${cat.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 text-2xl md:text-3xl ${cat.iconColor}`}>
                                {cat.icon}
                            </div>
                            <h3 className="text-lg md:text-xl font-bold text-naaya-dark mb-1 font-heading">{cat.name}</h3>
                            <p className="text-sm text-naaya-dark/60 font-medium">{cat.description}</p>
                        </button>
                    )
                })}
            </div>
        </section>
    );
};

export default BlogCategories;
