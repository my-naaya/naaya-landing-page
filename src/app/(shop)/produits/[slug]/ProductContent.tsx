'use client';

// =============================================
// ProductContent — Page de vente haute conversion
// Client Component : fetche Firestore au runtime (navigateur)
// Reçoit "slug" en prop depuis le Server Component page.tsx
// =============================================

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useCart } from '@/contexts/CartContext';
import {
    Package, Leaf, WifiOff, Flag, BookMarked, Truck,
    Headphones, Play, BadgeCheck, Star, ArrowRight,
    Check, ShoppingCart, Ban, MousePointerClick, LibraryBig, Brain, Recycle, Handshake, BookOpen, Sparkles,
    type LucideProps,
} from 'lucide-react';
import { trackStudioCtaClicked } from '@/lib/analytics';
import Breadcrumb from '@/components/ui/Breadcrumb';

// ── Helper : mapping des noms Material Icons → composants Lucide ──
// Utilisé pour les icônes stockées dynamiquement dans Firestore
type IconName = string;
const ICON_MAP: Record<IconName, React.ComponentType<LucideProps>> = {
    wifi_off:     WifiOff,
    eco:          Leaf,
    auto_stories: BookOpen,
    flag:         Flag,
    menu_book:    BookMarked,
    local_shipping: Truck,
    headphones:   Headphones,
    play_arrow:   Play,
    verified:     BadgeCheck,
    star:         Star,
    check:        Check,
    shopping_cart: ShoppingCart,
    arrow_forward: ArrowRight,
    block:        Ban,
    touch_app:    MousePointerClick,
    library_add:  LibraryBig,
    psychology:   Brain,
    recycling:    Recycle,
    handshake:    Handshake,
    inventory_2:  Package,
    check_circle: Check,
    child_care:   BookOpen,
    battery_charging_full: Check,
    library_music: Headphones,
};

function DynIcon({ name, className }: { name: string; className?: string }) {
    const Icon = ICON_MAP[name] ?? Leaf;
    return <Icon className={className ?? 'w-6 h-6'} />;
}

// Type des données produit Firestore
interface ProductData {
    slug: string;
    name: string;
    price: number;
    stock_quantity: number;
    description: string;
    category: string;
    main_image: string;
    type?: 'storybox' | 'audio_story';
    gallery?: string[];
    videoUrl?: string;
    audio_samples?: Array<{ title: string; duration: string; genre: string }>;
    benefits?: Array<{ icon: string; title: string; text: string }>;
    pedagogical_features?: Record<string, boolean>;
    characteristics?: Record<string, string>;
    seo?: {
        title: string;
        description: string;
        image: string;
        index: boolean;
    };
}

// Interface des props du composant
interface ProductContentProps {
    slug: string;
}

// Formater le prix en euros (ex: 69.99 → "69,99€")
function formatPrice(price: number): string {
    return (price?.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }) ?? '0,00') + '€';
}

// Données de secours (Fallback) si Firestore est inaccessible
const FALLBACK_PRODUCT: ProductData = {
    slug: 'boite-histoire-naaya',
    name: 'La boîte à histoires naaya',
    price: 69.99,
    stock_quantity: 100,
    type: 'storybox',
    description: "La boîte à histoires naaya est une conteuse audio sans écran, sans ondes et éco-conçue, conçue pour éveiller l'imaginaire des enfants de 3 à 8 ans.",
    category: 'Conteuse',
    main_image: 'https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54', // Image par défaut
    characteristics: {
        "Âge": "3 à 8 ans",
        "Autonomie": "10 heures",
        "Capacité": "100+ histoires",
        "Connexion": "Sans ondes (Outil de transfert USB)"
    },
    benefits: [
        { icon: 'wifi_off', title: '100% sans ondes', text: 'Une écoute saine, sans Bluetooth ni WiFi, pour protéger le sommeil et la santé.' },
        { icon: 'eco', title: 'Éco-conçu', text: 'Fabriqué à partir de matériaux biosourcés et recyclables en France.' },
        { icon: 'auto_stories', title: 'Éveil créatif', text: 'Développe le vocabulaire et la concentration loin de la passivité des écrans.' }
    ]
};

export default function ProductContent({ slug }: ProductContentProps) {
    // État du produit (null = pas encore chargé)
    const [product, setProduct] = useState<ProductData | null>(null);
    // État de chargement
    const [loading, setLoading] = useState(true);
    // Feedback visuel après ajout au panier
    const [addedToCart, setAddedToCart] = useState(false);
    // Hook du panier global
    const { addItem } = useCart();

    // Récupérer le produit depuis Firestore au chargement
    useEffect(() => {
        let isMounted = true;

        async function fetchProduct() {
            // Promesse de timeout (2 secondes)
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Timeout Firestore')), 2000)
            );

            try {
                const fetchPromise = (async () => {
                    // 1. Chercher par champ "slug"
                    const q = query(
                        collection(db, 'products'),
                        where('slug', '==', slug)
                    );
                    const querySnap = await getDocs(q);

                    if (!querySnap.empty) {
                        return querySnap.docs[0].data() as ProductData;
                    } else {
                        // 2. Fallback ID
                        const docRef = doc(db, 'products', slug);
                        const docSnap = await getDoc(docRef);
                        if (docSnap.exists()) {
                            return docSnap.data() as ProductData;
                        }
                    }
                    return null;
                })();

                // Course entre le fetch et le timeout
                const result = await Promise.race([fetchPromise, timeoutPromise]) as ProductData | null;
                
                if (isMounted) {
                    if (result) {
                        setProduct(result);
                    } else {
                        // Si le slug ne correspond à rien, on met le fallback si c'est le slug par défaut
                        if (slug === 'boite-histoire-naaya') {
                            setProduct(FALLBACK_PRODUCT);
                        }
                    }
                }
            } catch (error) {
                console.error('Erreur ou Timeout Firestore (fetchProduct) :', error);
                if (isMounted) {
                    // En cas d'erreur ou timeout, on charge le fallback pour ne pas bloquer l'utilisateur
                    setProduct(FALLBACK_PRODUCT);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchProduct();
        return () => { isMounted = false; };
    }, [slug]);

    // Fonction d'ajout au panier avec feedback visuel
    function handleAddToCart() {
        if (!product) return;
        addItem({
            id: product.slug || slug,
            name: product.name || 'Boîte à histoires naaya',
            price: product.price,
            image: product.main_image,
            quantity: 1,
        });
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
    }

    // ── Skeleton de chargement ────────────────────
    if (loading) {
        return (
            <div className="bg-background-light text-naaya-green">
                <section className="relative bg-naaya-cream overflow-hidden pt-8 md:pt-12 pb-16 lg:pb-24">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
                            <div className="w-full">
                                <div className="rounded-xl bg-gray-200 aspect-square animate-pulse" />
                            </div>
                            <div className="space-y-6 w-full">
                                <div className="h-4 w-40 bg-gray-200 rounded animate-pulse" />
                                <div className="h-12 w-full bg-gray-200 rounded animate-pulse" />
                                <div className="h-6 w-3/4 bg-gray-200 rounded animate-pulse" />
                                <div className="h-10 w-32 bg-gray-200 rounded-full animate-pulse" />
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    // Si le produit n'a pas été trouvé après chargement
    if (!product) {
        return (
            <div className="bg-background-light text-naaya-green min-h-[50vh] flex items-center justify-center">
                <div className="text-center space-y-4">
                    <DynIcon name="inventory_2" className="w-16 h-16 text-gray-300" />
                    <p className="text-xl text-gray-500">Produit temporairement indisponible</p>
                </div>
            </div>
        );
    }

    // ── Données dynamiques ──
    const isInStock = product.stock_quantity > 0;

    return (
        <div className="bg-background-light text-naaya-green transition-colors duration-300">

            {/* ════════════════════════════════════════ */}
            {/* 1. HERO — Image + Titre + Prix + CTA    */}
            {/* ════════════════════════════════════════ */}
            <section className="relative bg-naaya-cream overflow-hidden pt-8 md:pt-12 pb-16 lg:pb-24 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <Breadcrumb
                        items={[
                            { label: 'Accueil', href: '/' },
                            { label: 'Boutique', href: '/boutique/' },
                            { label: product.name },
                        ]}
                        className="mb-6"
                    />
                    <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">

                        {/* Image produit — priorité haute */}
                        <div className="relative order-1 group w-full">
                            <div className="absolute inset-0 bg-primary/10 rounded-xl transform rotate-3 scale-95 transition-transform group-hover:rotate-1" />
                            <div className="relative rounded-xl overflow-hidden shadow-xl aspect-square bg-white">
                                <Image
                                    alt={product.name}
                                    className="w-full h-full object-cover transform transition duration-700 hover:scale-105"
                                    src={product.main_image}
                                    fill
                                    priority
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                />
                                <div className="absolute top-6 left-6 bg-white/90 backdrop-blur text-xs font-bold uppercase tracking-wide text-naaya-green py-2 px-4 rounded-full shadow-sm flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                                    Fabriqué en France
                                </div>
                            </div>
                        </div>

                        {/* Texte + Prix + CTA */}
                        <div className="order-2 space-y-8 w-full mt-2 lg:mt-0">
                            <div className="space-y-4">
                                {/* Badge éco */}
                                <div className="inline-flex items-center space-x-2 text-primary font-bold text-sm uppercase tracking-wider">
                                    <Leaf className="w-5 h-5" />
                                    <span>Éco-conçu &amp; éthique</span>
                                </div>

                                {/* Titre H1 principal */}
                                <h1 className="text-[clamp(1.75rem,5vw,3rem)] font-bold font-heading text-naaya-green leading-[1.15] tracking-tight">
                                    La boîte à histoires qui fait grandir l&apos;imaginaire.
                                </h1>

                                {/* Description dynamique depuis Firestore */}
                                <p className="text-base md:text-lg text-gray-600 max-w-lg leading-relaxed">
                                    {product.description}
                                </p>

                                {/* Caractéristiques dynamiques */}
                                {product.characteristics && Object.keys(product.characteristics).length > 0 && (
                                    <div className="flex flex-wrap gap-4 pt-2">
                                        {Object.entries(product.characteristics).map(([key, value], idx) => (
                                            <div key={idx} className="flex items-center gap-2 bg-naaya-cream/50 px-4 py-2 rounded-full border border-naaya-yellow/50 text-sm font-medium text-naaya-green/90 shadow-sm">
                                                <DynIcon
                                                    name={
                                                        (key?.toLowerCase() ?? '').includes('âge') || (key?.toLowerCase() ?? '').includes('age') ? 'child_care' :
                                                        (key?.toLowerCase() ?? '').includes('autonomie') || (key?.toLowerCase() ?? '').includes('batterie') ? 'battery_charging_full' :
                                                        (key?.toLowerCase() ?? '').includes('histoire') ? 'library_music' : 'check_circle'
                                                    }
                                                    className="w-4 h-4 text-primary"
                                                />
                                                <span><span className="opacity-70">{key} :</span> <strong className="text-naaya-green">{value}</strong></span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Prix + Bouton ajouter au panier */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                                <div className="flex flex-col">
                                    <span className="text-3xl font-bold text-naaya-green">
                                        {formatPrice(product.price)}
                                    </span>
                                    <span className="text-sm text-gray-500">Livraison offerte dès 100€</span>
                                </div>

                                {/* Bouton conditionnel selon le stock */}
                                {isInStock ? (
                                    <button
                                        onClick={handleAddToCart}
                                        className={`group ${HAND_DRAWN_CTA_BASE} gap-3 px-8 py-4 text-lg font-semibold cursor-pointer whitespace-nowrap ${addedToCart
                                            ? 'bg-green-500 text-white'
                                            : 'bg-naaya-green hover:brightness-110 text-naaya-cream animate-soft-pulse'
                                            }`}
                                    >
                                        <HandDrawnPillOutline strokeColor={addedToCart ? '#3c3c3b' : '#fffce8'} />
                                        <span className="relative z-10 flex items-center justify-center gap-3">
                                            {addedToCart ? (
                                                <>
                                                    <Check className="w-5 h-5" />
                                                    Ajouté !
                                                </>
                                            ) : (
                                                <>
                                                    <ShoppingCart className="w-5 h-5" />
                                                    Ajouter au panier
                                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                                </>
                                            )}
                                        </span>
                                    </button>
                                ) : (
                                    <button
                                        disabled
                                        className="flex items-center justify-center gap-3 bg-gray-300 text-gray-500 px-8 py-4 rounded-full text-lg font-semibold cursor-not-allowed whitespace-nowrap"
                                    >
                                        Rupture de stock
                                        <Ban className="w-5 h-5" />
                                    </button>
                                )}
                            </div>

                            {/* Badge Klarna — visible si prix ≥ 35 € */}
                            {product.price >= 35 && (
                                <div className="flex items-center gap-3 mt-4 px-4 py-3 rounded-xl border border-[#FFB3C7]/40 bg-[#FFB3C7]/5">
                                    <div className="flex-shrink-0 bg-[#FFB3C7] text-white text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-md">
                                        Klarna
                                    </div>
                                    <span className="text-sm text-naaya-green/70 leading-snug">
                                        Payez en 3 fois sans frais avec Klarna.
                                    </span>
                                </div>
                            )}

                            {/* Option personnalisation avec le Studio naaya (Priorité 9) */}
                            <div className="mt-6 p-5 rounded-2xl bg-white/80 border border-naaya-terracotta/25 shadow-xs relative overflow-hidden">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-naaya-terracotta/10 text-naaya-terracotta flex-shrink-0 flex items-center justify-center mt-0.5">
                                        <Sparkles className="w-5 h-5" />
                                    </div>
                                    <div className="flex-grow">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-naaya-terracotta font-body bg-naaya-terracotta/10 px-2.5 py-0.5 rounded-full">
                                                Atelier magique
                                            </span>
                                            <span className="text-xs text-stone-500 font-medium">Offert avec la boîte</span>
                                        </div>
                                        <h4 className="font-heading font-bold text-base text-naaya-dark mt-1">
                                            Personnalisez cette conteuse avec le prénom de votre enfant
                                        </h4>
                                        <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                                            Créez une histoire sur-mesure dans notre Studio. Elle sera directement chargée dans sa boîte avant expédition, sans aucun surcoût.
                                        </p>
                                        <div className="mt-3">
                                            <Link
                                                href="/studio"
                                                onClick={() => trackStudioCtaClicked('product_page')}
                                                className="inline-flex items-center gap-2 text-xs font-bold text-naaya-terracotta hover:text-naaya-dark font-body group transition-colors"
                                            >
                                                <span>Personnaliser dans le Studio</span>
                                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Trust badges */}
                            <div className="pt-8 border-t border-gray-200/50 grid grid-cols-2 gap-6 text-sm text-naaya-green">
                                <div className="flex items-center gap-3">
                                <WifiOff className="w-6 h-6 opacity-80" />
                                    <span className="font-semibold leading-tight">100% sans ondes<br />et sans écran</span>
                                </div>
                                <div className="flex items-center gap-3">
                                <Flag className="w-6 h-6 opacity-80" />
                                    <span className="font-semibold leading-tight">Conçu et assemblé<br />en France</span>
                                </div>
                                <div className="flex items-center gap-3">
                                <BookMarked className="w-6 h-6 opacity-80" />
                                    <span className="font-semibold leading-tight">Contenu pédagogique<br />original</span>
                                </div>
                                <div className="flex items-center gap-3">
                                <Truck className="w-6 h-6 opacity-80" />
                                    <span className="font-semibold leading-tight">Livraison<br />éco-responsable</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
                {/* Éléments décoratifs */}
                <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-naaya-yellow rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none" />
                <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 bg-green-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none" />
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 2. AUDIO — Écoutez la magie naaya       */}
            {/* ════════════════════════════════════════ */}
            {product.audio_samples && product.audio_samples.length > 0 && (
                <section className="py-20 lg:py-28 bg-white">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12 lg:mb-16">
                            <span className="inline-flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider mb-4">
                                <Headphones className="w-5 h-5" />
                                Découvrez nos histoires
                            </span>
                            <h2 className="text-3xl md:text-4xl font-heading font-bold text-naaya-green">
                                Écoutez la magie naaya
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
                            {product.audio_samples.map((sample, idx) => (
                                <div key={idx} className="bg-naaya-cream/40 border border-naaya-cream rounded-2xl p-6 lg:p-8 group hover:shadow-lg transition-all duration-300 h-full flex flex-col justify-between">
                                    <div className="flex items-center gap-4 mb-4">
                                        <button className="w-12 h-12 rounded-full bg-primary/10 group-hover:bg-primary text-primary group-hover:text-white flex items-center justify-center transition-all duration-300 shrink-0 cursor-pointer whitespace-nowrap">
                                            <Play className="w-6 h-6" />
                                        </button>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-heading font-bold text-sm lg:text-[15px] text-naaya-green leading-snug" title={sample.title}>
                                                {sample.title}
                                            </h3>
                                            <span className="text-xs text-gray-500 uppercase tracking-wide block mt-1">{sample.genre} · {sample.duration}</span>
                                        </div>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-0 group-hover:w-1/2 transition-all duration-1000 rounded-full" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ════════════════════════════════════════ */}
            {/* 3. BÉNÉFICES — 3 colonnes épurées        */}
            {/* ════════════════════════════════════════ */}
            {product.benefits && product.benefits.length > 0 && (
                <section className="py-20 lg:py-28 bg-background-light">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12 lg:mb-16">
                            <h2 className="text-3xl md:text-4xl font-heading font-bold text-naaya-green">
                                Pourquoi choisir {product.name?.toLowerCase() ?? 'naaya'} ?
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
                            {product.benefits.map((benefit, idx) => (
                                <div key={idx} className="bg-white rounded-2xl p-8 lg:p-10 text-center group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                    <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                                        <DynIcon name={benefit.icon} className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-xl font-heading font-bold text-naaya-green mb-3">{benefit.title}</h3>
                                    <p className="text-base md:text-lg text-gray-600 leading-relaxed">{benefit.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* SECTIONS SPÉCIFIQUES POUR LA BOÎTE À HISTOIRES */}
            {product.type === 'storybox' && (
                <>

            {/* ════════════════════════════════════════ */}
            {/* 4. TUTORIEL — Trois étapes pour s'évader */}
            {/* ════════════════════════════════════════ */}
            <section className="py-20 lg:py-28 bg-white">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12 lg:mb-16">
                        <h2 className="text-3xl md:text-4xl font-heading font-bold text-naaya-green">
                            Trois étapes pour s&apos;évader
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-0 relative">
                        <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />

                        {[
                                    { icon: 'touch_app' as const, step: 1, title: 'Choisissez', text: 'Sélectionnez les histoires qui plairont à votre enfant.' },
                                    { icon: 'library_add' as const, step: 2, title: 'Combinez', text: 'Composez une bibliothèque audio sur mesure.' },
                                    { icon: 'headphones' as const, step: 3, title: 'Écoutez', text: 'Laissez la magie opérer, sans écran et sans onde.' },
                        ].map(({ icon, step, title, text }) => (
                            <div key={step} className="relative flex flex-col items-center text-center p-6 lg:p-8">
                                <div className="w-24 h-24 bg-naaya-cream rounded-full flex items-center justify-center mb-6 relative z-10 shadow-sm">
                                    <DynIcon name={icon} className="w-10 h-10 text-primary" />
                                </div>
                                <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-4">{step}</div>
                                <h3 className="text-xl font-heading font-bold text-naaya-green mb-2">{title}</h3>
                                <p className="text-base md:text-lg text-gray-600 leading-relaxed">{text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 5. PROMESSE NAAYA                       */}
            {/* ════════════════════════════════════════ */}
            <section className="py-16 bg-naaya-cream/30 border-y border-naaya-cream/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-naaya-cream rounded-lg lg:rounded-xl p-8 lg:p-12 shadow-sm relative overflow-hidden text-center">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-naaya-yellow/30 rounded-full blur-3xl pointer-events-none" />
                        <div className="relative z-10 max-w-4xl mx-auto">
                            <h2 className="text-3xl lg:text-4xl font-heading font-bold text-naaya-green mb-8 lg:mb-12">
                                La promesse naaya
                            </h2>
                            <div className="grid md:grid-cols-3 gap-8 lg:gap-12 text-left md:text-center">
                                {[
                                    { icon: 'psychology' as const, title: 'Éducation positive', text: "Nous accompagnons l'éveil de l'enfant avec douceur, en stimulant son autonomie et sa confiance, loin des écrans." },
                                    { icon: 'recycling' as const, title: 'Écologie', text: 'Un engagement sans compromis : matériaux bio-sourcés, zéro plastique vierge, et une conception 100% saine sans ondes.' },
                                    { icon: 'handshake' as const, title: 'Héritage durable', text: "Fabriqué en France avec amour, naaya est un objet précieux conçu pour durer, se réparer et se transmettre." },
                                ].map(({ icon, title, text }) => (
                                    <div key={title} className="flex flex-col items-center">
                                        <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm text-primary">
                                            <DynIcon name={icon} className="w-8 h-8 text-primary" />
                                        </div>
                                        <h3 className="text-xl font-heading font-bold text-naaya-green mb-2">{title}</h3>
                                        <p className="text-naaya-green/80 text-base md:text-lg leading-relaxed">{text}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-10 pt-8 border-t border-naaya-green/10">
                                <p className="font-body italic text-naaya-green text-base md:text-lg leading-relaxed">
                                    &quot;Parce que l&apos;avenir de nos enfants s&apos;écrit aujourd&apos;hui, dans le respect de leur rythme et de leur planète.&quot;
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 6. ENGAGEMENT                           */}
            {/* ════════════════════════════════════════ */}
            <section className="py-16 lg:py-20 bg-naaya-green/5">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="inline-flex items-center gap-2 bg-naaya-yellow/30 text-naaya-green px-5 py-2 rounded-full text-sm font-bold uppercase tracking-wider mb-8">
                        <BadgeCheck className="w-5 h-5" />
                        Notre engagement
                    </div>
                    <h2 className="text-3xl lg:text-4xl font-heading font-bold text-naaya-green mb-6">Un engagement unique</h2>
                    <div className="bg-white rounded-2xl p-8 lg:p-12 shadow-sm border border-naaya-cream/60 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-primary via-naaya-yellow to-primary rounded-full" />
                        <p className="text-base md:text-lg lg:text-xl text-naaya-green font-medium leading-relaxed pl-6">
                            naaya est la seule boîte à histoires qui allie <span className="text-primary font-bold">exigence littéraire</span> et <span className="text-primary font-bold">éco-conception française</span>.
                        </p>
                        <div className="mt-6 pt-6 border-t border-naaya-cream/60 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-naaya-green/70 pl-6">
                            {[
                                    { icon: 'eco' as const, label: 'Matériaux bio-sourcés' },
                                    { icon: 'flag' as const, label: 'Conçu en France' },
                                    { icon: 'auto_stories' as const, label: 'Contenu original' },
                            ].map(({ icon, label }) => (
                                <div key={label} className="flex items-center gap-2">
                                    <DynIcon name={icon} className="w-5 h-5 text-primary" />
                                    <span>{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 7. ABONNEMENT                           */}
            {/* ════════════════════════════════════════ */}
            <section className="py-20 bg-background-light">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-naaya-yellow rounded-2xl p-8 lg:p-12 relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-30 rounded-full" />
                        <div className="absolute bottom-0 left-0 -ml-4 -mb-4 w-24 h-24 bg-white opacity-20 rounded-full" />
                        <div className="relative z-10 text-center">
                            <div className="w-14 h-14 mx-auto bg-naaya-green rounded-full flex items-center justify-center text-naaya-yellow mb-6">
                                <Star className="w-6 h-6" />
                            </div>
                            <h3 className="text-2xl lg:text-3xl font-heading font-bold text-naaya-green mb-3">Abonnement découverte</h3>
                            <p className="text-naaya-green/80 mb-8 leading-relaxed max-w-lg mx-auto text-base md:text-lg">
                                Recevez de nouvelles histoires chaque mois directement sur votre compte naaya. Renouvelez l&apos;imaginaire à l&apos;infini.
                            </p>
                            <div className="bg-white/40 backdrop-blur-sm rounded-xl p-4 mb-6 border border-white/20 max-w-sm mx-auto">
                                <div className="flex justify-between items-center">
                                    <span className="text-naaya-green font-medium">Prix mensuel</span>
                                    <span className="text-naaya-green font-bold">à partir de 10,99€ / mois</span>
                                </div>
                            </div>
                            <button className={`${HAND_DRAWN_CTA_BASE} bg-naaya-green hover:bg-naaya-green/90 text-white font-semibold py-4 px-10 gap-2 cursor-pointer mx-auto`}>
                                <HandDrawnPillOutline strokeColor="#fffce8" />
                                <span className="relative z-10 flex items-center gap-2">
                                    En savoir plus
                                    <ArrowRight className="w-4 h-4" />
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>
            {/* Fin des sections spécifiques à storybox */}
            </>)}

            {/* Image de fin */}
            <section className="h-64 md:h-80 w-full relative overflow-hidden">
                <Image
                    alt="Child reading book in soft warm light atmosphere"
                    className="object-cover"
                    fill
                    sizes="100vw"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuA5jgZZ3MYwvY2ow86DruMOTotfA4jyDREQsam22oXomsq19sDUD9lrVDdPQa9PAwM0XAsCZovpm3X-RW3DdpcT4paYeUhCGlqT8C3FRu7dHpOS-kYtFl3VcndKSFCXpkvHLJrh2vFfm7iWq9ELFr_d_-G5lIqXfAvIX9zfBYZH1iUEwwcKuIoNNIF1spgAjArAxj6O685J_kJF_LplZXM8jhvG6pG3WbGs8tFx5slfoMfS-xvalu7qVLY8AulF09-ev9uQxUgRZoyo"
                />
                <div className="absolute inset-0 bg-primary/20 mix-blend-multiply" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <h2 className="text-3xl md:text-5xl font-bold text-white text-center px-4 drop-shadow-md">
                        Cultivez leur imagination
                    </h2>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* BOUTON STICKY MOBILE — Ajouter au panier */}
            {/* ════════════════════════════════════════ */}
            {isInStock && (
                <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-col">
                            <span className="text-lg font-bold text-naaya-green">{formatPrice(product.price)}</span>
                            <span className="text-xs text-gray-500">Livraison offerte dès 100€</span>
                        </div>
                        <button
                            onClick={handleAddToCart}
                            className={`${HAND_DRAWN_CTA_BASE} gap-2 px-6 py-3 font-semibold text-sm cursor-pointer ${addedToCart
                                ? 'bg-green-500 text-white'
                                : 'bg-naaya-green text-naaya-cream hover:brightness-110'
                                }`}
                        >
                            <HandDrawnPillOutline strokeColor={addedToCart ? '#3c3c3b' : '#fffce8'} />
                            <span className="relative z-10 flex items-center gap-2">
                                {addedToCart ? <Check className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
                                {addedToCart ? 'Ajouté !' : 'Ajouter au panier'}
                            </span>
                        </button>
                    </div>
                    {/* Badge Klarna mobile */}
                    {product.price >= 35 && (
                        <p className="text-center text-[12px] text-[#D1477A] mt-1.5 font-medium">
                            Payez en 3 fois sans frais avec Klarna.
                        </p>
                    )}
                </div>
            )}

            {/* Spacer pour le bouton sticky mobile */}
            <div className="lg:hidden h-20" />

        </div>
    );
}
