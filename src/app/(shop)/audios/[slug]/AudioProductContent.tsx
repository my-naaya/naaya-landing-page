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
    duration?: string;
    age?: string;
    author?: string;
    narrator?: string;
    univers?: string;
    tags?: string[];
}

interface Props {
    slug: string;
}

export default function AudioProductContent({ slug }: Props) {
    const [audio, setAudio] = useState<AudioData | null>(null);
    const [otherAudios, setOtherAudios] = useState<AudioData[]>([]);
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

                let fetchedAudio: AudioData | null = null;
                if (!querySnap.empty) {
                    fetchedAudio = querySnap.docs[0].data() as AudioData;
                    setAudio(fetchedAudio);
                } else {
                    // Fallback par ID
                    const docRef = doc(db, 'audios', slug);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        fetchedAudio = docSnap.data() as AudioData;
                        setAudio(fetchedAudio);
                    }
                }

                // Fetch other audios for the marquee
                const allAudiosSnap = await getDocs(collection(db, 'audios'));
                const allAudios = allAudiosSnap.docs
                    .map(doc => doc.data() as AudioData)
                    .filter(a => a.slug !== slug);
                setOtherAudios(allAudios);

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
            <nav className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 lg:pt-32">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-naaya-terracotta/60">
                    <a href="/boutique" className="hover:text-naaya-terracotta transition-colors">Boutique</a>
                    <span className="material-icons-round text-xs">chevron_right</span>
                    <span className="text-naaya-terracotta">Histoire Audio</span>
                </div>
            </nav>

            {/* MAIN CONTENT */}
            <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
                    
                    {/* LEFT COLUMN: VISUAL ANCHOR */}
                    <div className="lg:col-span-5 relative w-full max-w-md mx-auto lg:max-w-none">
                        <div className="sticky top-32">
                            {/* Floating Cover Card */}
                            <div className="relative group perspective-1000">
                                {/* Glow effect */}
                                <div className={`absolute -inset-8 bg-gradient-to-tr from-naaya-terracotta/20 to-naaya-yellow/20 rounded-[60px] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000 ${isPlaying ? 'opacity-100 scale-110' : ''}`} />
                                
                                <div className={`relative aspect-[4/5] rounded-[32px] md:rounded-[48px] overflow-hidden shadow-[0_32px_64px_-16px_rgba(233,78,22,0.15)] bg-white border-8 border-white transform-gpu transition-all duration-1000 group-hover:rotate-y-6 group-hover:rotate-x-2 group-hover:scale-[1.02] ${isPlaying ? 'animate-float' : ''}`}>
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
                                            className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white text-naaya-terracotta flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all"
                                        >
                                            <span className="material-icons-round text-5xl md:text-6xl">
                                                {isPlaying ? 'pause' : 'play_arrow'}
                                            </span>
                                        </button>
                                    </div>

                                    {/* Price Badge on Cover */}
                                    <div className="absolute top-6 right-6 bg-naaya-yellow text-naaya-green px-5 py-2 rounded-full font-quicksand font-bold shadow-lg transform rotate-6">
                                        {audio.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                                    </div>
                                </div>

                                {/* Floating Tags */}
                                <div className="absolute -bottom-8 -left-4 md:-bottom-10 md:-left-6 bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-xl border border-naaya-cream flex items-center gap-3 animate-float delay-700">
                                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-naaya-yellow/20 flex items-center justify-center text-naaya-terracotta">
                                        <span className="material-icons-round text-xl">face</span>
                                    </div>
                                    <div>
                                        <p className="text-[10px] md:text-xs font-bold opacity-40 uppercase">Âge conseillé</p>
                                        <p className="font-quicksand font-bold text-base md:text-lg">{audio.age}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: EDITORIAL CONTENT */}
                    <div className="lg:col-span-7 space-y-8 lg:space-y-10 mt-12 lg:mt-0 w-full">
                        {/* Title & Author */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <span className="px-4 py-1.5 rounded-full bg-naaya-green text-white text-[10px] font-bold uppercase tracking-widest">
                                    {audio.univers || 'Aventure'}
                                </span>
                            </div>
                            <div className="space-y-2">
                                <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold font-quicksand text-naaya-green leading-tight">
                                    {audio.title}
                                </h1>
                                <p className="text-xl font-medium text-naaya-terracotta/80 font-quicksand">
                                    Par {audio.author || 'Inconnu'}
                                </p>
                            </div>
                        </div>

                        {/* Quick Characteristics Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-white/40 backdrop-blur-sm rounded-[24px] border border-white/60">
                            {[
                                { icon: 'face', label: 'Âge', value: audio.age || 'Pour tous' },
                                { icon: 'schedule', label: 'Durée', value: audio.duration || 'Non précisé' },
                                { icon: 'menu_book', label: 'Auteur', value: (audio.author || 'Inconnu').split(' ')[0] },
                                { icon: 'record_voice_over', label: 'Voix', value: (audio.narrator || 'Mystère').split(' ')[0] }
                            ].map((item, i) => (
                                <div key={i} className="flex flex-col items-center sm:items-start gap-1">
                                    <div className="flex items-center gap-2 text-naaya-terracotta/60">
                                        <span className="material-icons-round text-lg">{item.icon}</span>
                                        <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
                                    </div>
                                    <p className="font-quicksand font-bold text-naaya-green text-sm sm:text-base truncate w-full text-center sm:text-left">
                                        {item.value}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Description Section */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-2 text-naaya-green/40">
                                <div className="h-px flex-1 bg-current opacity-20"></div>
                                <span className="text-[10px] font-bold uppercase tracking-widest">Le résumé</span>
                                <div className="h-px flex-1 bg-current opacity-20"></div>
                            </div>
                            <p className="text-base md:text-lg text-gray-600 max-w-2xl leading-relaxed italic font-serif">
                                &ldquo;{audio.description}&rdquo;
                            </p>
                            
                            {/* Tags Cloud */}
                            {audio.tags && audio.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {audio.tags.map(tag => (
                                        <span key={tag} className="px-3 py-1 rounded-full bg-white/50 text-naaya-green/50 text-[10px] font-bold uppercase tracking-wider border border-transparent hover:border-naaya-terracotta/20 transition-colors">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Premium CTA Section */}
                        <div className="flex flex-col sm:flex-row items-center gap-8 pt-6">
                            <div className="flex flex-col items-center sm:items-start bg-white/60 px-6 py-3 rounded-2xl border border-white">
                                <span className="text-3xl font-bold text-naaya-green">{audio.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</span>
                                <span className="text-[10px] font-bold uppercase opacity-40 tracking-tighter">Paiement unique · Accès à vie</span>
                            </div>

                            <button 
                                onClick={handleAddToCart}
                                className={`group relative overflow-hidden w-full sm:w-auto px-10 py-5 rounded-full text-lg font-bold transition-all duration-500 shadow-[0_20px_40px_-12px_rgba(233,78,22,0.3)] hover:shadow-[0_25px_50px_-12px_rgba(233,78,22,0.4)] hover:-translate-y-1 active:scale-95 ${
                                    addedToCart 
                                    ? 'bg-green-600 text-white' 
                                    : 'bg-naaya-terracotta text-white'
                                }`}
                            >
                                <div className="relative z-10 flex items-center justify-center gap-3">
                                    <span className="material-icons-round text-2xl animate-pulse">
                                        {addedToCart ? 'check_circle' : 'auto_awesome'}
                                    </span>
                                    {addedToCart ? 'Dans votre bibliothèque' : 'Adopter cette histoire'}
                                </div>
                                <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 skew-x-12" />
                            </button>
                        </div>

                        {/* Narrator Subtle Mention */}
                        <div className="flex items-center gap-4 pt-4 text-naaya-green/60">
                            <div className="w-10 h-10 rounded-full bg-naaya-yellow/30 flex items-center justify-center">
                                <span className="material-icons-round text-xl">mic_external_on</span>
                            </div>
                            <p className="text-sm">
                                <span className="font-bold">Interprétation :</span> Une voix magique portée par <span className="text-naaya-terracotta font-bold">{audio.narrator || 'une voix mystère'}</span>.
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            {/* SECTION: L'EXPÉRIENCE AUDIO */}
            <section className="py-16 md:py-20 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
                        {[
                            { icon: 'auto_awesome', title: 'Imaginaire sans ondes', text: 'Une histoire conçue pour être écoutée sur la boîte Naaya, loin des écrans.' },
                            { icon: 'spatial_audio', title: 'Immersion totale', text: 'Un design sonore 3D qui transporte l\'enfant au cœur de l\'action.' },
                            { icon: 'cloud_download', title: 'Accès instantané', text: 'Disponible immédiatement dans votre application après l\'achat.' }
                        ].map((item, i) => (
                            <div key={i} className="p-8 bg-white rounded-3xl shadow-sm hover:shadow-md transition-shadow group text-center md:text-left">
                                <div className="w-14 h-14 mx-auto md:mx-0 rounded-2xl bg-naaya-cream flex items-center justify-center text-naaya-terracotta mb-6 group-hover:scale-110 transition-transform">
                                    <span className="material-icons-round text-2xl">{item.icon}</span>
                                </div>
                                <h3 className="text-xl font-quicksand font-bold mb-3 text-naaya-green">{item.title}</h3>
                                <p className="text-sm md:text-base text-gray-500 leading-relaxed">{item.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SECTION: AUTRES HISTOIRES (Marquee) */}
            {otherAudios.length > 0 && (
                <section className="py-16 bg-naaya-terracotta/5 overflow-hidden">
                    <div className="max-w-7xl mx-auto px-6 mb-8 text-center flex flex-col items-center gap-4">
                        <h2 className="text-3xl font-quicksand font-bold text-naaya-green">Explorez d&apos;autres univers</h2>
                        <a href="/boutique" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-naaya-terracotta hover:text-naaya-terracotta/80 transition-colors">
                            Voir toute la boutique
                            <span className="material-icons-round text-lg">arrow_forward</span>
                        </a>
                    </div>
                    <div className="relative flex overflow-x-hidden group">
                        <div className="flex animate-marquee space-x-6 px-3 hover:pause-animation">
                            {/* On duplique la liste plusieurs fois pour créer l'effet infini */}
                            {[...otherAudios, ...otherAudios, ...otherAudios].map((item, idx) => (
                                <a 
                                    href={`/audios/${item.slug}`} 
                                    key={`${item.slug}-${idx}`} 
                                    className="flex-shrink-0 w-64 bg-white rounded-3xl p-4 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 block border border-transparent hover:border-naaya-terracotta/20"
                                >
                                    <div className="relative aspect-square rounded-2xl overflow-hidden mb-4">
                                        <Image src={item.cover_image} alt={item.title} fill className="object-cover" sizes="256px" />
                                    </div>
                                    <h3 className="font-quicksand font-bold text-naaya-green truncate mb-1">{item.title}</h3>
                                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-500">
                                        <span>{item.univers}</span>
                                        <span className="text-naaya-terracotta">{item.age}</span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* STICKY MINI PLAYER (Mobile) */}
            {isPlaying && (
                <div className="fixed bottom-6 left-4 right-4 z-50 md:hidden animate-in fade-in slide-in-from-bottom-8">
                    <div className="bg-white p-3 rounded-2xl shadow-2xl border border-naaya-terracotta/20 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 relative">
                            <Image src={audio.cover_image} alt="" fill className="object-cover" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-[10px] font-bold uppercase text-naaya-terracotta tracking-wider">Lecture en cours</p>
                            <p className="font-bold text-sm truncate">{audio.title}</p>
                        </div>
                        <button onClick={togglePlay} className="w-10 h-10 rounded-full bg-naaya-terracotta text-white flex items-center justify-center">
                            <span className="material-icons-round text-lg">pause</span>
                        </button>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0) rotate(0); }
                    50% { transform: translateY(-15px) rotate(2deg); }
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
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-33.333333%); }
                }
                .animate-marquee {
                    animation: marquee 30s linear infinite;
                    width: max-content;
                }
                .hover\\:pause-animation:hover {
                    animation-play-state: paused;
                }
            `}</style>
        </div>
    );
}
