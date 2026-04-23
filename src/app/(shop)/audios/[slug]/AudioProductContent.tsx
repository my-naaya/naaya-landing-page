'use client';

// =============================================
// AudioProductContent — Page de vente Premium pour les histoires audio
// Design "Naaya Editorial Organic"
// =============================================

import { useEffect, useState, useRef } from 'react';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import Image from 'next/image';

// Structure des données Audio Firestore
interface AudioData {
    slug: string;
    title: string;
    description: string;
    price: number;
    cover_image: string;
    preview_url?: string;
    duration: string;
    age: string;
    author: string;
    narrator: string;
    univers: string;
    tags?: string[];
}

interface Props {
    slug: string;
}

export default function AudioProductContent({ slug }: Props) {
    const [audio, setAudio] = useState<AudioData | null>(null);
    const [loading, setLoading] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const { addItem } = useCart();

    useEffect(() => {
        async function fetchAudio() {
            try {
                // Recherche par slug dans la collection 'audios'
                const q = query(collection(db, 'audios'), where('slug', '==', slug));
                const querySnap = await getDocs(q);

                if (!querySnap.empty) {
                    setAudio(querySnap.docs[0].data() as AudioData);
                } else {
                    // Fallback par ID
                    const docRef = doc(db, 'audios', slug);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        setAudio(docSnap.data() as AudioData);
                    }
                }
            } catch (error) {
                console.error('Erreur :', error);
                toast.error("Impossible de charger l'histoire.");
            } finally {
                setLoading(false);
            }
        }
        fetchAudio();
    }, [slug]);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleAddToCart = () => {
        if (!audio) return;
        addItem({
            id: `audio-${audio.slug}`,
            name: audio.title,
            price: audio.price,
            image: audio.cover_image,
            quantity: 1,
        });
        setAddedToCart(true);
        toast.success(`${audio.title} ajouté au panier !`);
        setTimeout(() => setAddedToCart(false), 2000);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-naaya-cream flex items-center justify-center">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-naaya-terracotta/20 rounded-full"></div>
                    <div className="w-16 h-16 border-4 border-naaya-terracotta border-t-transparent rounded-full animate-spin absolute top-0"></div>
                </div>
            </div>
        );
    }

    if (!audio) {
        return (
            <div className="min-h-screen bg-naaya-cream flex flex-col items-center justify-center p-4">
                <h1 className="text-3xl font-quicksand font-bold text-naaya-green mb-6">Histoire égarée...</h1>
                <p className="text-gray-600 mb-8 max-w-md text-center">Il semble que cette histoire se soit envolée vers un autre univers.</p>
                <a href="/boutique" className="bg-naaya-terracotta text-white px-8 py-3 rounded-full font-bold shadow-lg hover:scale-105 transition-transform">
                    Retourner à la boutique
                </a>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-naaya-cream text-naaya-green selection:bg-naaya-terracotta/20 selection:text-naaya-terracotta font-sans overflow-x-hidden">
            
            {/* Audio Engine */}
            {audio.preview_url && (
                <audio 
                    ref={audioRef} 
                    src={audio.preview_url} 
                    onEnded={() => setIsPlaying(false)}
                    className="hidden"
                />
            )}

            {/* BACKGROUND ELEMENTS (Blobs) */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
                <div className="absolute top-[-10%] right-[-5%] w-[60vw] h-[60vw] bg-naaya-yellow/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[50vw] h-[50vw] bg-naaya-terracotta/5 rounded-full blur-[100px]" />
                <div className="absolute top-[30%] left-[20%] w-[30vw] h-[30vw] bg-naaya-green/5 rounded-full blur-[150px]" />
            </div>

            {/* HEADER / NAVIGATION BREADCRUMB */}
            <nav className="relative z-20 max-w-7xl mx-auto px-6 pt-24 lg:pt-32">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-naaya-terracotta/60">
                    <a href="/boutique" className="hover:text-naaya-terracotta transition-colors">Boutique</a>
                    <span className="material-icons-round text-xs">chevron_right</span>
                    <span className="text-naaya-terracotta">Histoire Audio</span>
                </div>
            </nav>

            {/* MAIN CONTENT */}
            <main className="relative z-10 max-w-7xl mx-auto px-6 py-12 lg:py-20">
                <div className="grid lg:grid-cols-12 gap-16 lg:gap-24 items-start">
                    
                    {/* LEFT COLUMN: VISUAL ANCHOR */}
                    <div className="lg:col-span-5 relative">
                        <div className="sticky top-32">
                            {/* Floating Cover Card */}
                            <div className="relative group perspective-1000">
                                {/* Glow effect */}
                                <div className={`absolute -inset-8 bg-gradient-to-tr from-naaya-terracotta/20 to-naaya-yellow/20 rounded-[60px] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000 ${isPlaying ? 'opacity-100 scale-110' : ''}`} />
                                
                                <div className={`relative aspect-[4/5] rounded-[48px] overflow-hidden shadow-[0_32px_64px_-16px_rgba(233,78,22,0.15)] bg-white border-8 border-white transform-gpu transition-all duration-1000 group-hover:rotate-y-6 group-hover:rotate-x-2 group-hover:scale-[1.02] ${isPlaying ? 'animate-float' : ''}`}>
                                    <Image 
                                        src={audio.cover_image} 
                                        alt={audio.title}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 1024px) 100vw, 40vw"
                                    />
                                    
                                    {/* Play Overlay */}
                                    <div className="absolute inset-0 bg-naaya-green/20 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                        <button 
                                            onClick={togglePlay}
                                            className="w-24 h-24 rounded-full bg-white text-naaya-terracotta flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all"
                                        >
                                            <span className="material-icons-round text-6xl">
                                                {isPlaying ? 'pause' : 'play_arrow'}
                                            </span>
                                        </button>
                                    </div>

                                    {/* Price Badge on Cover */}
                                    <div className="absolute top-8 right-8 bg-naaya-yellow text-naaya-green px-6 py-2 rounded-full font-quicksand font-bold shadow-lg transform rotate-6">
                                        {audio.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                                    </div>
                                </div>

                                {/* Floating Tags */}
                                <div className="absolute -bottom-10 -left-6 bg-white p-6 rounded-3xl shadow-xl border border-naaya-cream flex items-center gap-4 animate-float delay-700">
                                    <div className="w-12 h-12 rounded-2xl bg-naaya-yellow/20 flex items-center justify-center text-naaya-terracotta">
                                        <span className="material-icons-round">face</span>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold opacity-40 uppercase">Âge conseillé</p>
                                        <p className="font-quicksand font-bold text-lg">{audio.age}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: EDITORIAL CONTENT */}
                    <div className="lg:col-span-7 space-y-12">
                        {/* Title & Category */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <span className="px-4 py-1 rounded-full bg-naaya-green text-white text-xs font-bold uppercase tracking-widest">
                                    {audio.univers || 'Aventure'}
                                </span>
                                <span className="flex items-center gap-2 text-sm font-bold text-gray-500">
                                    <span className="material-icons-round text-lg text-naaya-terracotta">schedule</span>
                                    {audio.duration}
                                </span>
                            </div>
                            <h1 className="text-6xl lg:text-8xl font-quicksand font-bold leading-[0.9] tracking-tight">
                                {audio.title}
                            </h1>
                        </div>

                        {/* Description Section */}
                        <div className="space-y-8">
                            <p className="text-2xl lg:text-3xl text-naaya-green/80 font-light leading-relaxed">
                                {audio.description}
                            </p>
                            
                            {/* Tags Cloud */}
                            {audio.tags && audio.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {audio.tags.map(tag => (
                                        <span key={tag} className="px-4 py-2 rounded-xl bg-white border border-naaya-cream text-naaya-green/60 text-sm font-medium hover:border-naaya-terracotta hover:text-naaya-terracotta transition-colors cursor-default">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Narrator Card */}
                        <div className="p-8 bg-white/60 backdrop-blur-md rounded-[40px] border border-white flex flex-col md:flex-row items-center gap-8 shadow-sm">
                            <div className="w-20 h-20 rounded-full bg-naaya-yellow flex items-center justify-center text-naaya-green overflow-hidden border-4 border-white shadow-md">
                                <span className="material-icons-round text-4xl">record_voice_over</span>
                            </div>
                            <div className="flex-1 text-center md:text-left">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-naaya-terracotta mb-1">Une voix unique</h3>
                                <p className="text-2xl font-quicksand font-bold">Narré par {audio.narrator}</p>
                                <p className="text-sm text-gray-500 mt-2">Plongez dans l&apos;univers de cette histoire grâce à une interprétation magistrale.</p>
                            </div>
                            <button 
                                onClick={togglePlay}
                                className="px-6 py-3 rounded-full bg-naaya-green text-white font-bold flex items-center gap-3 hover:bg-naaya-terracotta transition-colors shadow-lg active:scale-95"
                            >
                                <span className="material-icons-round">{isPlaying ? 'pause' : 'play_circle'}</span>
                                {isPlaying ? 'En lecture' : 'Écouter l\'extrait'}
                            </button>
                        </div>

                        {/* CTA Section */}
                        <div className="flex flex-col sm:flex-row items-center gap-6 pt-6">
                            <button 
                                onClick={handleAddToCart}
                                className={`group relative overflow-hidden flex-1 w-full sm:w-auto px-12 py-6 rounded-full text-2xl font-bold transition-all duration-500 shadow-xl hover:shadow-2xl hover:-translate-y-1 active:scale-95 ${
                                    addedToCart 
                                    ? 'bg-green-600 text-white' 
                                    : 'bg-naaya-terracotta text-white'
                                }`}
                            >
                                <div className="relative z-10 flex items-center justify-center gap-4">
                                    <span className="material-icons-round text-3xl">
                                        {addedToCart ? 'check' : 'shopping_bag'}
                                    </span>
                                    {addedToCart ? 'Déjà au panier !' : 'Ajouter à ma bibliothèque'}
                                </div>
                                {!addedToCart && (
                                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                                )}
                            </button>
                            
                            <div className="flex flex-col items-center sm:items-start">
                                <span className="text-3xl font-bold">{audio.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</span>
                                <span className="text-xs font-bold uppercase opacity-40">TVA incluse</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* SECTION: L'EXPÉRIENCE AUDIO */}
            <section className="py-24 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: 'auto_awesome', title: 'Imaginaire sans ondes', text: 'Une histoire conçue pour être écoutée sur la boîte Naaya, loin des écrans.' },
                            { icon: 'spatial_audio', title: 'Immersion totale', text: 'Un design sonore 3D qui transporte l\'enfant au cœur de l\'action.' },
                            { icon: 'cloud_download', title: 'Accès instantané', text: 'Disponible immédiatement dans votre application après l\'achat.' }
                        ].map((item, i) => (
                            <div key={i} className="p-10 bg-white rounded-[40px] shadow-sm hover:shadow-md transition-shadow group">
                                <div className="w-16 h-16 rounded-3xl bg-naaya-cream flex items-center justify-center text-naaya-terracotta mb-8 group-hover:scale-110 group-hover:rotate-3 transition-transform">
                                    <span className="material-icons-round text-3xl">{item.icon}</span>
                                </div>
                                <h3 className="text-2xl font-quicksand font-bold mb-4">{item.title}</h3>
                                <p className="text-gray-500 leading-relaxed">{item.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* STICKY MINI PLAYER (Mobile) */}
            {isPlaying && (
                <div className="fixed bottom-6 left-6 right-6 z-50 md:hidden animate-in fade-in slide-in-from-bottom-8">
                    <div className="bg-white p-4 rounded-3xl shadow-2xl border border-naaya-terracotta/20 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 relative">
                            <Image src={audio.cover_image} alt="" fill className="object-cover" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-bold uppercase text-naaya-terracotta">Lecture en cours</p>
                            <p className="font-bold truncate">{audio.title}</p>
                        </div>
                        <button onClick={togglePlay} className="w-12 h-12 rounded-full bg-naaya-terracotta text-white flex items-center justify-center">
                            <span className="material-icons-round">pause</span>
                        </button>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0) rotate(0); }
                    50% { transform: translateY(-20px) rotate(2deg); }
                }
                .animate-float {
                    animation: float 6s ease-in-out infinite;
                }
                .perspective-1000 {
                    perspective: 1000px;
                }
                .rotate-y-6 {
                    transform: rotateY(6deg);
                }
                .rotate-x-2 {
                    transform: rotateX(2deg);
                }
            `}</style>
        </div>
    );
}
