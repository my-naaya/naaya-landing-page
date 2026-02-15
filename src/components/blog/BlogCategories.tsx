import React from 'react';
import Link from 'next/link';
// Using simple unicode/css shapes for icons to avoid needing extra dependencies immediately, 
// or reusable icons if we have them. For now, simple colored circles/placeholders.

const categories = [
    { name: "Diversité", description: "Ouvrir les esprits", color: "bg-blue-100", iconColor: "text-blue-600", icon: "🌍" },
    { name: "Made in France", description: "Savoir-faire local", color: "bg-red-100", iconColor: "text-red-600", icon: "🇫🇷" },
    { name: "Éducation", description: "Apprendre en jouant", color: "bg-green-100", iconColor: "text-green-600", icon: "📚" },
    { name: "Coulisses", description: "Dans l'atelier", color: "bg-yellow-100", iconColor: "text-yellow-600", icon: "🛠️" },
];

const BlogCategories: React.FC = () => {
    return (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {categories.map((cat, index) => (
                    <Link
                        key={index}
                        href={`/blog/categorie/${cat.name.toLowerCase().replace(/ /g, '-')}`}
                        className="group relative bg-white p-6 rounded-2xl shadow-sm hover:shadow-md border-2 border-transparent hover:border-naaya-terracotta/30 transition-all duration-300 text-center flex flex-col items-center"
                    >
                        <div className={`w-16 h-16 mb-4 rounded-full ${cat.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 text-3xl`}>
                            {cat.icon}
                        </div>
                        <h3 className="text-xl font-bold text-naaya-dark mb-1 font-heading">{cat.name}</h3>
                        <p className="text-sm text-naaya-dark/60 font-medium">{cat.description}</p>
                    </Link>
                ))}
            </div>
        </section>
    );
};

export default BlogCategories;
