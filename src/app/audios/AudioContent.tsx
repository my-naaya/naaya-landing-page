'use client';

// =============================================
// AudioContent — Page de détail d'une histoire audio
// =============================================
// Ce composant client :
// 1. Récupère l'ID du produit depuis l'URL (/audios/?id=xxx)
// 2. Charge les données du produit depuis Firestore (collection "audios")
// 3. Affiche la couverture, le titre, le prix, la description
// 4. Propose un lecteur d'extrait audio (preview_url)
// 5. Affiche les métadonnées (durée, âge conseillé, tags…)
// 6. Bouton « Ajouter au panier » en vert naaya (bg-naaya-green)
// =============================================
// STANDARDS NAAYA RESPECTÉS :
// - Fond : bg-naaya-cream (mode clair uniquement, aucune classe dark:)
// - Typographie : 16px mobile, 18px desktop (text-base md:text-lg)
// - Casse : majuscule uniquement en début de phrase
// =============================================

import { useEffect, useState, useRef, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useCart } from '@/contexts/CartContext';
import Link from 'next/link';

// ── Type des données Firestore pour un audio ──
// Ces champs correspondent à la structure d'un document
// dans la collection "audios" de Firestore
interface AudioData {
    /** Identifiant unique du produit (clé Firestore) */
    id: string;
    /** Titre de l'histoire */
    titre: string;
    /** Prix en euros (ex : 4.90) */
    prix: number;
    /** Description longue de l'histoire */
    description: string;
    /** Durée lisible (ex : "15 minutes") */
    duree: string;
    /** Âge conseillé (ex : "3 à 6 ans") */
    age: string;
    /** URL de l'image de couverture */
    image_url: string;
    /** URL de l'extrait audio à écouter */
    extrait_url: string;
    /** Booléen indiquant si l'histoire est premium */
    est_premium?: boolean;
    /** Nom de l'auteur (optionnel) */
    author?: string;
    /** Nom du narrateur (optionnel) */
    narrator?: string;
    /** Tags / catégories (optionnel) */
    tags?: string[];
    /** Univers de l'histoire pour les recommandations */
    univers?: string;
    /** Date de création pour trier les plus récents */
    date_creation?: any;
}

// ── Formater le prix en euros (ex : 4.90 → "4,90 €") ──
function formatPrice(price?: number): string {
    const numPrice = Number(price);
    if (isNaN(numPrice)) return "0,00 €";
    return numPrice.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }) + ' €';
}

// ── Formater le temps audio en minutes:secondes (42 → "0:42") ──
function formatTime(seconds?: number): string {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// ── Formater avec une seule majuscule en début de phrase ──
function formatSentenceCase(text?: string): string {
    if (!text || typeof text !== 'string') return '';
    // Mettre en minuscules et ne capitaliser que la première lettre
    const lower = text.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
}

// ── Composant interne qui utilise useSearchParams ──
// Séparé dans un Suspense car useSearchParams nécessite un boundary
function AudioPageContent() {
    // ── Récupérer l'ID depuis l'URL (?id=xxx) ──
    const searchParams = useSearchParams();
    const audioId = searchParams.get('id');

    // ── États ──
    const [audio, setAudio] = useState<AudioData | null>(null);
    const [recommendedAudios, setRecommendedAudios] = useState<AudioData[]>([]);
    const [loading, setLoading] = useState(true);
    const [addedToCart, setAddedToCart] = useState(false);

    // ── États du lecteur audio ──
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // ── Hook du panier global ──
    const { addItem } = useCart();

    // ── Charger les données depuis Firestore ──
    useEffect(() => {
        // Si pas d'ID dans l'URL, on arrête le chargement
        if (!audioId) {
            setLoading(false);
            return;
        }

        async function fetchAudio() {
            try {
                // On cherche le document dans la collection "audios"
                // L'ID correspond au paramètre ?id= dans l'URL
                const docRef = doc(db, 'audios', audioId!);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const currentData = docSnap.data() as AudioData;
                    console.log('Données brutes Firestore:', currentData);
                    setAudio(currentData);

                    // Charger les recommandations (autres histoires intelligentes)
                    try {
                        const audiosSnapshot = await getDocs(collection(db, 'audios'));
                        const allAudios = audiosSnapshot.docs
                            .map(d => {
                                const data = d.data() as AudioData;
                                // Assurer que l'id est présent même s'il manque dans les données Firestore
                                data.id = data.id || d.id;
                                return data;
                            })
                            .filter(a => a.id !== audioId);

                        const currentUnivers = currentData.univers;

                        let recommendations: AudioData[] = [];
                        let otherAudios = [...allAudios];

                        // Si l'histoire a un univers, on privilégie les histoires du même univers
                        if (currentUnivers) {
                            recommendations = allAudios.filter(a => a.univers === currentUnivers);
                            otherAudios = allAudios.filter(a => a.univers !== currentUnivers);
                        }

                        // S'il n'y a pas assez de recommandations dans le même univers (< 4)
                        if (recommendations.length < 4) {
                            // Trier les autres par date de création (du plus récent au plus ancien)
                            // En gérant les timestamps Firestore ou les strings ISO
                            otherAudios.sort((a, b) => {
                                const dateA = a.date_creation?.toMillis?.() || new Date(a.date_creation || 0).getTime();
                                const dateB = b.date_creation?.toMillis?.() || new Date(b.date_creation || 0).getTime();
                                return dateB - dateA;
                            });

                            const missingCount = 4 - recommendations.length;
                            recommendations = [...recommendations, ...otherAudios.slice(0, missingCount)];
                        } else {
                            // S'il y en a trop, on en garde 4 maximum
                            recommendations = recommendations.slice(0, 4);
                        }

                        setRecommendedAudios(recommendations);
                    } catch (recError) {
                        console.error('Erreur suggestions Firestore :', recError);
                    }
                } else {
                    console.error('Histoire audio introuvable dans Firestore');
                }
            } catch (error) {
                console.error('Erreur Firestore :', error);
            } finally {
                setLoading(false);
            }
        }

        fetchAudio();
    }, [audioId]);

    // ── Gestion du lecteur audio ──

    // Lancer ou mettre en pause l'extrait
    const togglePlay = useCallback(() => {
        const player = audioRef.current;
        if (!player) return;

        if (isPlaying) {
            player.pause();
        } else {
            player.play();
        }
        setIsPlaying(!isPlaying);
    }, [isPlaying]);

    // Mise à jour de la position de lecture
    const handleTimeUpdate = useCallback(() => {
        const player = audioRef.current;
        if (player) {
            setCurrentTime(player.currentTime);
        }
    }, []);

    // Quand les métadonnées audio sont chargées
    const handleLoadedMetadata = useCallback(() => {
        const player = audioRef.current;
        if (player) {
            setDuration(player.duration);
        }
    }, []);

    // Quand l'extrait est terminé → on remet le bouton "Play"
    const handleEnded = useCallback(() => {
        setIsPlaying(false);
        setCurrentTime(0);
    }, []);

    // Clic sur la barre de progression pour sauter à un moment
    const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const player = audioRef.current;
        if (!player || !duration) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const ratio = clickX / rect.width;
        player.currentTime = ratio * duration;
    }, [duration]);

    // ── Ajout au panier avec feedback visuel ──
    function handleAddToCart() {
        if (!audio) return;
        addItem({
            id: audio.id || audioId || 'audio-inconnu',
            name: formatSentenceCase(audio.titre || (audio as any).title) || 'Histoire audio',
            price: audio.prix ?? (audio as any).price ?? 0,
            image: audio.image_url || (audio as any).cover_image || '',
            quantity: 1,
        });
        // Activation du feedback "Ajouté !" pendant 2 secondes
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
    }

    // ══════════════════════════════════════════
    // SKELETON DE CHARGEMENT (pendant la requête Firestore)
    // ══════════════════════════════════════════
    if (loading) {
        return (
            <div className="bg-naaya-cream min-h-screen">
                <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
                        {/* Couverture skeleton */}
                        <div className="md:col-span-5 lg:col-span-4 flex justify-center">
                            <div className="w-[260px] md:w-full max-w-[340px] aspect-[2/3] rounded-xl bg-gray-200 animate-pulse" />
                        </div>
                        {/* Infos skeleton */}
                        <div className="md:col-span-7 lg:col-span-8 space-y-6">
                            <div className="h-4 w-48 bg-gray-200 rounded animate-pulse" />
                            <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
                            <div className="h-6 w-3/4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-12 w-40 bg-gray-200 rounded-full animate-pulse" />
                            <div className="h-16 w-full bg-gray-200 rounded-xl animate-pulse" />
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    // ══════════════════════════════════════════
    // PRODUIT INTROUVABLE (ou pas d'ID dans l'URL)
    // ══════════════════════════════════════════
    if (!audio) {
        return (
            <div className="bg-naaya-cream min-h-[50vh] flex items-center justify-center">
                <div className="text-center space-y-4">
                    <span className="material-icons-round text-6xl text-gray-300">
                        music_off
                    </span>
                    <p className="text-base md:text-lg text-gray-500">
                        Cette histoire audio est introuvable
                    </p>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-primary font-semibold hover:underline"
                    >
                        <span className="material-icons-round text-base">arrow_back</span>
                        Retour à l&apos;accueil
                    </Link>
                </div>
            </div>
        );
    }

    // ── Calcul de la progression du lecteur (en %) ──
    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

    // ══════════════════════════════════════════
    // RENDU PRINCIPAL DE LA PAGE AUDIO
    // ══════════════════════════════════════════
    return (
        <div className="bg-naaya-cream text-naaya-green">

            {/* Élément audio HTML caché (lecteur d'extrait) */}
            {(audio.extrait_url || (audio as any).preview_url) && (
                <audio
                    ref={audioRef}
                    src={audio.extrait_url || (audio as any).preview_url}
                    preload="metadata"
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={handleEnded}
                />
            )}

            {/* ═══════════════════════════════════════ */}
            {/* BREADCRUMBS — Fil d'Ariane              */}
            {/* ═══════════════════════════════════════ */}
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
                <div className="flex flex-wrap gap-2 text-sm text-text-muted">
                    <Link
                        href="/"
                        className="hover:text-primary transition-colors font-medium"
                    >
                        Accueil
                    </Link>
                    <span className="font-medium">/</span>
                    <span className="text-naaya-green font-medium">
                        {formatSentenceCase(audio.titre || (audio as any).title)}
                    </span>
                </div>
            </nav>

            {/* ═══════════════════════════════════════ */}
            {/* SECTION HERO — Couverture + Infos       */}
            {/* ═══════════════════════════════════════ */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">

                    {/* ── Colonne gauche : image de couverture ── */}
                    <div className="md:col-span-5 lg:col-span-4 flex justify-center md:justify-end">
                        <div className="w-[260px] md:w-full max-w-[340px] aspect-[2/3] relative rounded-xl shadow-xl overflow-hidden group">
                            <img
                                src={audio.image_url || (audio as any).cover_image || '/icon.png'}
                                alt={audio.titre || (audio as any).title || 'Couverture'}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                        </div>
                    </div>

                    {/* ── Colonne droite : titre, prix, métadonnées, CTA ── */}
                    <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-center text-center md:text-left space-y-5">

                        {/* Titre de l'histoire */}
                        <h1 className="text-3xl md:text-4xl font-bold font-quicksand text-naaya-green leading-tight">
                            {formatSentenceCase(audio.titre || (audio as any).title)}
                        </h1>

                        {/* Auteur (si disponible) */}
                        {audio.author && (
                            <p className="text-base md:text-lg text-text-muted font-medium">
                                Par <span className="text-naaya-green">{audio.author}</span>
                            </p>
                        )}

                        {/* ── Métadonnées : durée + âge conseillé ── */}
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                            {/* Badge durée */}
                            <div className="flex items-center gap-2 bg-white/60 border border-naaya-green/10 rounded-full px-4 py-2">
                                <span className="material-icons-round text-primary text-lg">
                                    schedule
                                </span>
                                <span className="text-sm font-semibold text-naaya-green">
                                    {audio.duree || (audio as any).duration}
                                </span>
                            </div>
                            {/* Badge âge conseillé */}
                            <div className="flex items-center gap-2 bg-white/60 border border-naaya-green/10 rounded-full px-4 py-2">
                                <span className="material-icons-round text-primary text-lg">
                                    child_care
                                </span>
                                <span className="text-sm font-semibold text-naaya-green">
                                    {audio.age}
                                </span>
                            </div>
                            {/* Badge narrateur (si disponible) */}
                            {audio.narrator && (
                                <div className="flex items-center gap-2 bg-white/60 border border-naaya-green/10 rounded-full px-4 py-2">
                                    <span className="material-icons-round text-primary text-lg">
                                        mic
                                    </span>
                                    <span className="text-sm font-semibold text-naaya-green">
                                        {audio.narrator}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* ── Prix ── */}
                        <div className="py-1">
                            <span className="text-3xl font-bold text-primary block mb-1">
                                {formatPrice(audio.prix ?? (audio as any).price)}
                            </span>
                            <span className="text-sm text-text-muted">
                                Achat unique, écoute à vie
                            </span>
                        </div>

                        {/* ═══════════════════════════════════════ */}
                        {/* LECTEUR D'EXTRAIT AUDIO                */}
                        {/* ═══════════════════════════════════════ */}
                        {(audio.extrait_url || (audio as any).preview_url) && (
                            <div className="w-full md:max-w-md bg-white/70 border border-naaya-green/10 rounded-2xl p-4 space-y-3">
                                <div className="flex items-center gap-4">
                                    {/* Bouton play / pause */}
                                    <button
                                        onClick={togglePlay}
                                        className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:brightness-110 transition-all cursor-pointer shrink-0"
                                        aria-label={isPlaying ? 'Mettre en pause' : 'Écouter l\'extrait'}
                                    >
                                        <span className="material-icons-round text-2xl">
                                            {isPlaying ? 'pause' : 'play_arrow'}
                                        </span>
                                    </button>

                                    {/* Infos + barre de progression */}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-naaya-green truncate">
                                            Extrait audio
                                        </p>

                                        {/* Barre de progression cliquable */}
                                        <div
                                            className="h-2 bg-gray-200 rounded-full mt-1.5 cursor-pointer overflow-hidden"
                                            onClick={handleProgressClick}
                                            role="progressbar"
                                            aria-valuenow={Math.round(progressPercent)}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                        >
                                            <div
                                                className="h-full bg-primary rounded-full transition-all duration-150"
                                                style={{ width: `${progressPercent}%` }}
                                            />
                                        </div>

                                        {/* Temps écoulé / durée totale */}
                                        <div className="flex justify-between text-xs text-text-muted mt-1">
                                            <span>{formatTime(currentTime)}</span>
                                            <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ═══════════════════════════════════════ */}
                        {/* BOUTON AJOUTER AU PANIER               */}
                        {/* Vert naaya (bg-naaya-green) bien visible */}
                        {/* ═══════════════════════════════════════ */}
                        <div className="flex flex-col gap-3 w-full md:max-w-md pt-2">
                            <button
                                onClick={handleAddToCart}
                                className={`w-full flex items-center justify-center gap-3 py-4 px-8 rounded-full text-lg font-semibold shadow-md transition-all transform hover:-translate-y-0.5 cursor-pointer ${addedToCart
                                    ? 'bg-green-500 text-white shadow-green-500/20'
                                    : 'bg-naaya-green hover:brightness-110 text-naaya-cream'
                                    }`}
                            >
                                {addedToCart ? (
                                    <>
                                        <span className="material-icons-round">check</span>
                                        Ajouté au panier !
                                    </>
                                ) : (
                                    <>
                                        <span className="material-icons-round">shopping_cart</span>
                                        Ajouter au panier
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════ */}
            {/* SÉPARATEUR                              */}
            {/* ═══════════════════════════════════════ */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="border-t border-naaya-green/10" />
            </div>

            {/* ═══════════════════════════════════════ */}
            {/* DESCRIPTION + DÉTAILS TECHNIQUES       */}
            {/* ═══════════════════════════════════════ */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12">

                    {/* ── Colonne principale : description de l'histoire ── */}
                    <div className="lg:col-span-2 space-y-6">
                        <h2 className="text-2xl font-bold font-quicksand text-naaya-green flex items-center gap-2">
                            <span className="material-icons-round text-primary">menu_book</span>
                            L&apos;histoire
                        </h2>
                        <div className="space-y-4 text-naaya-green/80 leading-relaxed">
                            {/* On sépare la description en paragraphes si elle contient des \n */}
                            {formatSentenceCase(audio.description || '').split('\n').map((paragraph, index) => (
                                <p key={index} className="text-base md:text-lg">
                                    {paragraph}
                                </p>
                            ))}
                        </div>

                        {/* Tags / catégories */}
                        {audio.tags && audio.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-4">
                                {audio.tags.map((tag, index) => (
                                    <span
                                        key={index}
                                        className="px-3 py-1 bg-white/60 border border-naaya-green/10 text-text-muted rounded-full text-sm font-medium"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Colonne secondaire : détails techniques ── */}
                    <div className="space-y-6">

                        {/* Carte détails */}
                        <div className="bg-white/70 border border-naaya-green/10 rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-bold font-quicksand text-naaya-green mb-4 flex items-center gap-2">
                                <span className="material-icons-round text-primary">tune</span>
                                Détails
                            </h3>
                            <div className="space-y-3">
                                {/* Durée */}
                                <div className="flex justify-between items-center py-2 border-b border-dashed border-naaya-green/10">
                                    <span className="text-sm text-text-muted">Durée</span>
                                    <span className="text-sm font-semibold text-naaya-green">
                                        {audio.duree || (audio as any).duration}
                                    </span>
                                </div>
                                {/* Âge conseillé */}
                                <div className="flex justify-between items-center py-2 border-b border-dashed border-naaya-green/10">
                                    <span className="text-sm text-text-muted">Âge conseillé</span>
                                    <span className="text-sm font-semibold text-naaya-green">
                                        {audio.age}
                                    </span>
                                </div>
                                {/* Langue */}
                                <div className="flex justify-between items-center py-2 border-b border-dashed border-naaya-green/10">
                                    <span className="text-sm text-text-muted">Langue</span>
                                    <span className="text-sm font-semibold text-naaya-green">
                                        Français
                                    </span>
                                </div>
                                {/* Format */}
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm text-text-muted">Format</span>
                                    <span className="text-sm font-semibold text-naaya-green">
                                        Audio numérique
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Carte crédits (auteur / narrateur) */}
                        {(audio.author || audio.narrator) && (
                            <div className="bg-white/70 border border-naaya-green/10 rounded-xl p-6 shadow-sm">
                                <h3 className="text-lg font-bold font-quicksand text-naaya-green mb-4 flex items-center gap-2">
                                    <span className="material-icons-round text-primary">groups</span>
                                    Crédits
                                </h3>
                                <ul className="space-y-4">
                                    {audio.author && (
                                        <li className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                <span className="material-icons-round">edit</span>
                                            </div>
                                            <div>
                                                <p className="text-xs text-text-muted uppercase tracking-wide font-bold">
                                                    Auteur
                                                </p>
                                                <p className="text-naaya-green font-medium">
                                                    {audio.author}
                                                </p>
                                            </div>
                                        </li>
                                    )}
                                    {audio.narrator && (
                                        <li className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                <span className="material-icons-round">mic</span>
                                            </div>
                                            <div>
                                                <p className="text-xs text-text-muted uppercase tracking-wide font-bold">
                                                    Narrateur
                                                </p>
                                                <p className="text-naaya-green font-medium">
                                                    {audio.narrator}
                                                </p>
                                            </div>
                                        </li>
                                    )}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════ */}
            {/* SECTION RECOMMANDATIONS                 */}
            {/* ═══════════════════════════════════════ */}
            {recommendedAudios.length > 0 && (
                <section className="bg-white/70 py-12 md:py-16 border-t border-naaya-green/10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h2 className="text-2xl font-bold font-quicksand text-naaya-green text-center mb-8">
                            Ces histoires audio pourraient vous plaire
                        </h2>

                        {/* Carrousel avec scroll snap horizontal */}
                        <div className="flex overflow-x-auto gap-6 pb-6 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-4 px-4 sm:mx-0 sm:px-0">
                            {recommendedAudios.map((rec, index) => (
                                <Link
                                    key={index}
                                    href={`/audios/?id=${rec.id}`}
                                    className="snap-start shrink-0 w-[240px] flex flex-col group cursor-pointer"
                                    prefetch={false}
                                >
                                    <div className="w-full aspect-[2/3] relative rounded-xl shadow-md overflow-hidden mb-4 bg-naaya-cream">
                                        <img
                                            src={rec.image_url || ((rec as any).cover_image) || '/icon.png'}
                                            alt={rec.titre || ((rec as any).title) || 'Couverture'}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </div>
                                    <div className="flex-1 flex flex-col">
                                        {/* Badge Thème */}
                                        {rec.univers && (
                                            <span className="bg-naaya-green/10 text-naaya-green text-xs font-medium px-2 py-1 rounded w-fit mb-2">
                                                {formatSentenceCase(`thème : ${rec.univers}`)}
                                            </span>
                                        )}
                                        <h3 className="text-base md:text-lg font-bold text-naaya-green font-quicksand leading-tight mb-2 group-hover:text-primary transition-colors">
                                            {formatSentenceCase(rec.titre || (rec as any).title)}
                                        </h3>
                                        <div className="mt-auto flex items-center justify-between">
                                            <span className="text-base text-text-muted flex items-center gap-1">
                                                <span className="material-icons-round text-sm">schedule</span>
                                                {rec.duree || (rec as any).duration}
                                            </span>
                                            <span className="text-base md:text-lg font-bold text-primary">
                                                {formatPrice(rec.prix ?? (rec as any).price)}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ═══════════════════════════════════════ */}
            {/* BOUTON STICKY MOBILE (visible < lg)    */}
            {/* Reste fixe en bas pour faciliter l'achat */}
            {/* ═══════════════════════════════════════ */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col">
                        <span className="text-lg font-bold text-naaya-green">
                            {formatPrice(audio.prix ?? (audio as any).price)}
                        </span>
                        <span className="text-xs text-text-muted">
                            Achat unique
                        </span>
                    </div>
                    <button
                        onClick={handleAddToCart}
                        className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm shadow-sm transition-all cursor-pointer ${addedToCart
                            ? 'bg-green-500 text-white'
                            : 'bg-naaya-green text-naaya-cream hover:brightness-110'
                            }`}
                    >
                        <span className="material-icons-round text-lg">
                            {addedToCart ? 'check' : 'shopping_cart'}
                        </span>
                        {addedToCart ? 'Ajouté !' : 'Ajouter au panier'}
                    </button>
                </div>
            </div>

            {/* Espace en bas pour que le bouton sticky ne cache pas le contenu */}
            <div className="lg:hidden h-20" />
        </div>
    );
}

// ── Composant exporté (enveloppé dans un Suspense) ──
// Le Suspense est nécessaire car useSearchParams() a besoin
// d'un boundary pour fonctionner correctement côté client
export default function AudioContent() {
    return (
        <Suspense
            fallback={
                <div className="bg-naaya-cream min-h-screen flex items-center justify-center">
                    <div className="animate-pulse text-text-muted text-base md:text-lg">
                        Chargement...
                    </div>
                </div>
            }
        >
            <AudioPageContent />
        </Suspense>
    );
}
