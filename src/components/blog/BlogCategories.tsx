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
        <section className="max-w-7xl mx-auto px-6 sm:px-6 lg:px-8 mb-20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {categories.map((cat, index) => {
                    const isActive = selectedCategory === cat.name;
                    return (
                        <button
                            key={index}
                            onClick={() => onSelectCategory(isActive ? null : cat.name)}
                            className={`group relative bg-white p-6 rounded-2xl shadow-sm hover:shadow-md border-2 transition-all duration-300 text-center flex flex-col items-center ${isActive ? 'border-naaya-terracotta' : 'border-transparent hover:border-naaya-terracotta/30'
                                }`}
                        >
                            <div className={`w-16 h-16 mb-4 rounded-full ${cat.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 text-3xl`}>
                                {cat.icon}
                            </div>
                            <h3 className="text-xl font-bold text-naaya-dark mb-1 font-heading">{cat.name}</h3>
                            <p className="text-sm text-naaya-dark/60 font-medium">{cat.description}</p>
                        </button>
                    )
                })}
            </div>
        </section>
    );
};

export default BlogCategories;
