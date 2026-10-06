"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { toast } from 'sonner';
import { ChevronDown, Play, Clock, Headphones } from 'lucide-react';
import { IconInstagram } from '@/components/Icons';

/**
 * Interface pour les histoires audio (depuis la collection 'audios')
 */
interface AudioStory {
    id: string;
    slug: string;
    title: string;
    description: string;
    price: number;
    cover_image: string;
    duration: string;
    univers: string;
}

export default function ShopContent() {
    const [audios, setAudios] = useState<AudioStory[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedAge, setSelectedAge] = useState<string>('all');

    // Chargement des données Firestore au montage du composant
    useEffect(() => {
        async function fetchAudios() {
            try {
                const querySnapshot = await getDocs(collection(db, 'audios'));
                const audioData: AudioStory[] = [];
                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    audioData.push({
                        id: doc.id,
                        slug: data.slug || doc.id,
                        title: data.title || "Histoire sans titre",
                        description: data.description || "",
                        price: data.price || 0,
                        cover_image: data.cover_image || "/assets/placeholder.webp",
                        duration: data.duration || "N/A",
                        univers: data.univers || "Inconnu",
                    });
                });
                setAudios(audioData);
            } catch (error) {
                console.error("Erreur Firestore (audios):", error);
                toast.error("Impossible de charger les histoires audio.");
            } finally {
                setLoading(false);
            }
        }
        fetchAudios();
    }, []);

    // Filtrage des histoires
    const filteredStories = audios.filter(story => {
        const matchesCategory = selectedCategory === 'all' || 
            (story.univers && story.univers.toLowerCase() === selectedCategory.toLowerCase());
        return matchesCategory;
    });

    // Extraction dynamique des univers pour le filtre
    const categories = Array.from(new Set(audios.map(a => a.univers).filter(Boolean)));

    return (
        <div className="bg-naaya-cream text-naaya-dark min-h-screen">
            {/* Hero Section - La Boîte Magique */}
            <section className="px-4 lg:px-20 pt-8 md:pt-12 pb-12">
                <div className="max-w-7xl mx-auto">
                    <div className="relative overflow-hidden rounded-[32px] sm:rounded-[40px] bg-naaya-yellow/20 min-h-[380px] flex flex-col md:flex-row items-center justify-between p-6 sm:p-8 md:p-16 gap-6 sm:gap-8 border border-naaya-yellow/30">
                        <div className="flex-1 space-y-6 z-10 w-full">
                            <span className="inline-block px-4 py-1 rounded-full bg-naaya-terracotta text-white text-xs font-bold uppercase tracking-widest">
                                En vedette
                            </span>
                            <h1 className="font-quicksand text-[clamp(1.85rem,6vw,3.75rem)] font-bold leading-tight text-naaya-dark">
                                L&apos;objet magique :<br />
                                <span className="text-naaya-terracotta">La boîte naaya</span>
                            </h1>
                            <p className="font-sans text-base sm:text-lg text-naaya-dark/70 max-w-md">
                                L&apos;aventure commence ici. Une conteuse sans ondes et sans écran pour faire rêver vos enfants.
                            </p>
                            {/* Lien vers la page produit de la boîte */}
                            <Link href="/produits/boite-histoire-naaya" className="inline-flex items-center justify-center bg-naaya-green text-naaya-cream font-quicksand font-bold px-8 sm:px-10 py-4 rounded-full hover:bg-naaya-terracotta transition-all shadow-lg hover:-translate-y-1 min-h-[48px] text-center w-full sm:w-auto">
                                Découvrir la boîte
                            </Link>
                        </div>
                        <div className="flex-1 relative w-full h-full min-h-[300px] flex justify-center items-center">
                            <div className="absolute inset-0 bg-naaya-terracotta/5 rounded-full blur-3xl animate-pulse" />
                            <Image
                                alt="La boîte naaya"
                                className="rounded-[32px] shadow-2xl w-full max-w-sm object-cover aspect-square relative z-10 border-8 border-white"
                                src="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54"
                                width={500}
                                height={500}
                                priority
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Filters Section */}
            <section className="px-4 lg:px-20 py-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-naaya-dark/10 pb-12">
                    <div className="flex flex-col gap-4 flex-1">
                        <h3 className="font-quicksand font-bold text-2xl text-naaya-dark">Quel âge a l&apos;explorateur ?</h3>
                        <div className="flex flex-wrap gap-3">
                            {['3-6 ans', '6-9 ans', '9-12 ans'].map(age => (
                                <button 
                                    key={age}
                                    onClick={() => setSelectedAge(age)} 
                                    className={`px-6 py-2 rounded-full border-2 font-quicksand font-bold transition-all ${
                                        selectedAge === age 
                                        ? 'bg-naaya-dark text-naaya-cream border-naaya-dark' 
                                        : 'text-naaya-dark border-naaya-dark/20 hover:border-naaya-dark'
                                    }`}
                                >
                                    {age}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 w-full md:w-72">
                        <h3 className="font-quicksand font-bold text-2xl text-naaya-dark">Choisissez votre univers</h3>
                        <div className="relative">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full appearance-none bg-white border border-naaya-dark/10 rounded-2xl px-6 py-3 font-quicksand font-bold text-naaya-dark focus:ring-2 focus:ring-naaya-terracotta cursor-pointer shadow-sm"
                            >
                                <option value="all">Tous les univers</option>
                                {categories.map(cat => (
                                    <option key={cat} value={cat.toLowerCase()}>{cat}</option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-naaya-dark">
                                <ChevronDown className="w-5 h-5" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Audio Grid Section */}
            <section className="px-4 lg:px-20 py-12 pb-32">
                <div className="max-w-7xl mx-auto">
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="animate-pulse space-y-4">
                                    <div className="aspect-square bg-naaya-dark/5 rounded-[32px]" />
                                    <div className="h-4 bg-naaya-dark/5 rounded w-3/4" />
                                    <div className="h-4 bg-naaya-dark/5 rounded w-1/2" />
                                </div>
                            ))}
                        </div>
                    ) : filteredStories.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
                            {filteredStories.map((story) => (
                                <Link 
                                    key={story.id} 
                                    href={`/audio/${story.slug}/`}
                                    className="group block"
                                >
                                    <div className="relative aspect-[4/5] rounded-[40px] overflow-hidden mb-6 shadow-xl transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-naaya-terracotta/20 bg-white border-4 border-white">
                                        <Image
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            src={story.cover_image}
                                            alt={story.title}
                                            fill
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                                        />
                                        <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-sm px-4 py-1.5 rounded-full text-naaya-terracotta z-10 shadow-sm">
                                            <span className="font-quicksand font-bold text-xs uppercase tracking-wider">{story.univers}</span>
                                        </div>
                                        <div className="absolute inset-0 bg-naaya-terracotta/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                                            <div className="bg-white p-5 rounded-full text-naaya-terracotta shadow-2xl scale-75 group-hover:scale-100 transition-transform duration-500">
                                                <Play className="w-10 h-10" />
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2 px-2">
                                        <h4 className="font-quicksand font-bold text-xl leading-tight text-naaya-dark group-hover:text-naaya-terracotta transition-colors line-clamp-1">
                                            {story.title}
                                        </h4>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-naaya-dark/50 flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                {story.duration}
                                            </span>
                                            <span className="font-quicksand font-bold text-lg text-naaya-green">
                                                {story.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="py-16 px-6 max-w-2xl mx-auto text-center bg-white/70 backdrop-blur-sm rounded-[32px] border border-naaya-dark/5 shadow-sm space-y-6 my-8">
                            <div className="w-16 h-16 mx-auto bg-naaya-terracotta/10 text-naaya-terracotta rounded-full flex items-center justify-center">
                                <Headphones className="w-8 h-8" />
                            </div>
                            
                            <div className="space-y-3">
                                <span className="inline-block px-4 py-1 rounded-full bg-naaya-yellow/30 text-naaya-dark text-xs font-bold uppercase tracking-widest">
                                    En studio d&apos;enregistrement 🎙️
                                </span>
                                <h3 className="text-2xl md:text-3xl font-quicksand font-bold text-naaya-dark">
                                    Nos contes prennent vie en ce moment même
                                </h3>
                                <p className="text-base text-naaya-dark/70 leading-relaxed max-w-lg mx-auto">
                                    Chaque histoire naaya est écrite avec soin et enregistrée en studio avec des artistes passionnés pour faire voyager vos enfants sans aucun écran. Nos premiers récits arrivent très bientôt !
                                </p>
                            </div>

                            <div className="pt-2">
                                <a
                                    href="https://www.instagram.com/my_naaya/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-3 bg-naaya-terracotta text-white font-quicksand font-bold px-8 py-4 rounded-full hover:bg-naaya-dark transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                                >
                                    <IconInstagram className="w-5 h-5" />
                                    <span>Suivre les coulisses sur Instagram</span>
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section - Bas de page */}
            <section className="px-4 lg:px-20 py-20 bg-naaya-green text-naaya-cream overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
                <div className="max-w-7xl mx-auto text-center space-y-8 relative z-10">
                    <h2 className="text-4xl md:text-5xl font-quicksand font-bold max-w-2xl mx-auto">
                        Prêt pour une nouvelle aventure ?
                    </h2>
                    <p className="text-lg opacity-80 max-w-xl mx-auto">
                        Offrez à vos enfants des milliers de mondes à explorer, le tout sans écran et en toute sécurité.
                    </p>
                    <Link href="/produits/boite-histoire-naaya" className="inline-block bg-naaya-terracotta text-white font-quicksand font-bold px-12 py-5 rounded-full hover:scale-105 transition-transform shadow-2xl">
                        Acheter la boîte naaya
                    </Link>
                </div>
            </section>
        </div>
    );
}
