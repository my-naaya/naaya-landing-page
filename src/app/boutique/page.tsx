"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { stories } from '@/data/stories';

export default function ShopPage() {
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedAge, setSelectedAge] = useState<string>('all');

    const filteredStories = stories.filter(story => {
        const matchesCategory = selectedCategory === 'all' || story.category.toLowerCase() === selectedCategory.toLowerCase();
        // Since mock data doesn't have age ranges yet, we'll just show all for age filter or implement logic later
        // For now, let's assume all stories are suitable for all ages in this demo
        return matchesCategory;
    });

    const categories = ['Aventure', 'Épique', 'Féerique', 'Nature', 'Sommeil', 'Apprentissage'];

    return (
        <div className="bg-background-light dark:bg-background-dark text-[#1a281f] dark:text-[#fffce8] min-h-screen transition-colors duration-300">
            {/* Hero Section */}
            <section className="px-4 lg:px-20 py-8 pt-24 md:pt-32">
                <div className="max-w-7xl mx-auto">
                    <div className="relative overflow-hidden rounded-xl bg-naaya-beige min-h-[400px] flex flex-col md:flex-row items-center justify-between p-8 md:p-16 gap-8">
                        <div className="flex-1 space-y-6 z-10">
                            <h1 className="font-heading text-4xl md:text-6xl font-bold leading-tight text-[#1a281f]">L&apos;objet magique :<br />La boîte naaya</h1>
                            <p className="font-sans text-lg text-[#1a281f]/80 max-w-md">L&apos;aventure commence ici. Une conteuse sans ondes et sans écran pour faire rêver vos enfants.</p>
                            <Link href="/produits/naaya" className="inline-block bg-primary text-[#fffce8] font-heading font-bold px-8 py-4 rounded-full hover:scale-105 transition-transform shadow-lg shadow-primary/20">
                                Découvrir la boîte
                            </Link>
                        </div>
                        <div className="flex-1 relative w-full h-full min-h-[300px] flex justify-center items-center">
                            <Image
                                alt="La boîte naaya"
                                className="rounded-xl shadow-2xl w-full max-w-sm object-cover aspect-square"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3tObZkgNPv3SqsIBOfIljELqeQRcf5574Og6ZCRoMXf0Jgm1F0lyMbrLsK9I_N3j-XICAd1FdIm3zjAL4ySiWgKOP5iYwXiEfwWj4H6pEHVrV7_JoeMAJkIZaZ49UUcoxWv6f3m0M3VbyLJXQrH_U8Yue0Rl6zTPqGhjBa39-NxC8sDQO7P94rQORRnjT3GfINcEq1bo7togcdq7tMF1WhUdnB90KTXql45YTS8fYqBmddenajUZpCYZ5JhmlHIn-CTGO_IpTeE7n"
                                width={500}
                                height={500}
                                priority
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Filters Section */}
            <section className="px-4 lg:px-20 py-6 space-y-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
                    {/* Age Filter Column */}
                    <div className="flex flex-col gap-4 flex-1">
                        <h3 className="font-heading font-bold text-xl text-[#1a281f] dark:text-[#fffce8]">Quel âge a l&apos;explorateur ?</h3>
                        <div className="flex flex-wrap gap-3">
                            {/* Mock functionality for buttons */}
                            <button onClick={() => setSelectedAge('3-6')} className={`px-6 py-2 rounded-full border-2 border-[#1a281f] font-heading font-bold transition-all ${selectedAge === '3-6' ? 'bg-[#1a281f] text-naaya-cream' : 'text-[#1a281f] hover:bg-[#1a281f] hover:text-naaya-cream'}`}>3-6 ans</button>
                            <button onClick={() => setSelectedAge('6-9')} className={`px-6 py-2 rounded-full border-2 border-primary font-heading font-bold transition-all ${selectedAge === '6-9' ? 'bg-primary text-[#fffce8] border-primary' : 'text-[#1a281f] hover:bg-primary hover:text-[#fffce8]'}`}>6-9 ans</button>
                            <button onClick={() => setSelectedAge('9-12')} className={`px-6 py-2 rounded-full border-2 border-[#1a281f] font-heading font-bold transition-all ${selectedAge === '9-12' ? 'bg-[#1a281f] text-naaya-cream' : 'text-[#1a281f] hover:bg-[#1a281f] hover:text-naaya-cream'}`}>9-12 ans</button>
                        </div>
                    </div>
                    {/* Universe Filter Column with Dropdown */}
                    <div className="flex flex-col gap-4 w-full md:w-64">
                        <h3 className="font-heading font-bold text-xl text-[#1a281f] dark:text-[#fffce8]">Choisissez votre univers</h3>
                        <div className="relative">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full appearance-none bg-naaya-beige border-none rounded-full px-6 py-2.5 font-heading font-bold text-naaya-dark focus:ring-2 focus:ring-primary cursor-pointer"
                            >
                                <option value="all">Tous les univers</option>
                                {categories.map(cat => (
                                    <option key={cat} value={cat.toLowerCase()}>{cat}</option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-naaya-dark">
                                <span className="material-icons-round">keyboard_arrow_down</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Audio Grid Section */}
            <section className="px-4 lg:px-20 py-12">
                <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {filteredStories.map((story) => (
                        <div key={story.id} className="group cursor-pointer">
                            <div className="relative aspect-square rounded-xl overflow-hidden mb-4 shadow-md transition-shadow hover:shadow-xl bg-gray-100 dark:bg-white/5">
                                <Image
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    src={story.image}
                                    alt={`Illustration de ${story.title}`}
                                    fill
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                />
                                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-naaya-dark z-10">
                                    <span className="font-heading font-bold text-xs uppercase tracking-wider">{story.category}</span>
                                </div>
                                <div className="absolute inset-0 bg-black/20 opacity-0 flex items-center justify-center transition-opacity duration-300 group-hover:opacity-100 z-10">
                                    <div className="bg-white/90 p-4 rounded-full text-primary scale-90 group-hover:scale-100 transition-transform">
                                        <span className="material-icons-round text-4xl">play_arrow</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <h4 className="font-heading font-bold text-lg leading-tight text-[#1a281f] dark:text-[#fffce8] line-clamp-1">{story.title}</h4>
                                    <p className="text-sm text-[#1a281f]/70 dark:text-[#fffce8]/70 font-sans">{story.duration}</p>
                                    <div className="flex items-center gap-2 text-[#1a281f] dark:text-[#fffce8]">
                                        <span className="material-icons-round text-base">volume_up</span>
                                        <span className="font-heading font-bold">{story.price}</span>
                                    </div>
                                </div>
                                <button className="bg-primary text-white rounded-full hover:scale-110 transition-transform shadow-lg shadow-primary/20 w-10 h-10 flex items-center justify-center">
                                    <span className="material-icons-round">add</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Sticky Audio Player (Mock) */}
            <section className="px-4 lg:px-20 py-8 sticky bottom-0 z-40 pointer-events-none">
                <div className="max-w-7xl mx-auto pointer-events-auto">
                    <div className="bg-primary text-white p-4 pr-8 rounded-xl shadow-lg flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <button className="bg-white text-primary size-12 rounded-full flex items-center justify-center hover:scale-105 transition-transform">
                                <span className="material-icons-round text-2xl">play_arrow</span>
                            </button>
                            <div className="flex flex-col">
                                <span className="text-xs font-bold uppercase tracking-wider opacity-80">Lecture en cours</span>
                                <span className="font-heading font-bold text-sm md:text-base line-clamp-1">Le Chevalier de naaya</span>
                            </div>
                        </div>
                        <div className="hidden md:flex flex-1 items-center gap-4 max-w-md">
                            <div className="h-1.5 flex-1 bg-white/30 rounded-full overflow-hidden">
                                <div className="h-full bg-white w-1/3"></div>
                            </div>
                            <span className="text-sm font-bold whitespace-nowrap">02:15 / 12:40</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <button className="hover:scale-110 transition-transform hidden sm:block">
                                <span className="material-icons-round">volume_up</span>
                            </button>
                            {/* Close button mock */}
                            <button className="hover:rotate-90 transition-transform">
                                <span className="material-icons-round">close</span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
