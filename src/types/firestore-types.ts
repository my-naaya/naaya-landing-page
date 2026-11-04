// =============================================
// Types Firestore — Architecture E-Commerce naaya
// =============================================
// Ces interfaces décrivent la structure des documents
// stockés dans Firestore. Elles sont utilisées côté
// client (Next.js) pour typer les requêtes et les réponses.
// =============================================

import { Timestamp } from 'firebase/firestore';

// ── Collection: products ──────────────────────

/**
 * Caractéristiques pédagogiques du produit.
 * Stockées comme un "map" (objet) dans Firestore.
 */
export interface PedagogicalFeatures {
    /** Développe l'imagination via des histoires audio sans images */
    mental_imagery: boolean;
    /** Favorise la concentration et l'écoute active */
    cognitive_focus: boolean;
    /** Développe le vocabulaire et la compréhension orale */
    language_acquisition: boolean;
    /** Aide à gérer les émotions à travers les contes */
    emotional_intelligence: boolean;
    /** Alternative sans écran pour les enfants */
    digital_detox: boolean;
}

// ── Sous-interfaces pour les nouveaux champs ────

/**
 * Dimensions du colis en centimètres.
 */
export interface ProductDimensions {
    length: number;
    width: number;
    height: number;
    /** Unité toujours en centimètres */
    unit: 'cm';
}

/**
 * Résumé dénormalisé des avis clients.
 * Dénormalisé dans le document produit pour éviter
 * des lectures coûteuses à chaque affichage.
 */
export interface ReviewsSummary {
    /** Moyenne des notes (ex: 4.8) */
    average_rating: number;
    /** Nombre total d'avis */
    total_count: number;
}

/**
 * Une variante de produit (ex: couleur, tranche d'âge).
 */
export interface ProductVariant {
    /** Identifiant unique de la variante */
    id: string;
    /** Libellé affiché (ex: "Tranche d'âge 3-5 ans") */
    name: string;
    /**
     * SKU (Stock Keeping Unit) de la variante.
     * Référence interne unique pour la gestion des stocks.
     */
    sku: string;
    /** Prix de la variante en euros */
    price: number;
    /**
     * Prix barré pour la promo — null si aucune promotion active.
     * Ne pas utiliser 0 : utiliser null.
     */
    compare_at_price: number | null;
    /** Quantité en stock pour cette variante */
    stock_quantity: number;
    /** URL de l'image spécifique à cette variante (optionnel) */
    image?: string;
}

/**
 * Un produit du catalogue naaya.
 * Collection Firestore : `products`
 * ID du document : auto-généré ou basé sur le slug
 */
export interface Product {
    /** Identifiant URL-friendly (ex: "boite-naaya") */
    slug: string;
    /** Nom complet du produit */
    name: string;
    /** Prix en euros (ex: 69.99) */
    price: number;
    /** Quantité en stock */
    stock_quantity: number;
    /** Description longue du produit */
    description: string;
    /** URL de l'image principale */
    main_image: string;
    /** URLs des images supplémentaires */
    gallery: string[];
    /** Caractéristiques pédagogiques */
    pedagogical_features: PedagogicalFeatures;
    /** Date de création du document — doit être un Timestamp Firestore natif, pas une string ISO */
    created_at: Timestamp;
    /** Date de dernière mise à jour — doit être un Timestamp Firestore natif, pas une string ISO */
    updated_at: Timestamp;

    // ── Gestion du catalogue ─────────────────────

    /**
     * Statut de publication du produit.
     * - 'draft' : brouillon, non visible dans le catalogue.
     * - 'published' : visible et achetable.
     * - 'archived' : retiré du catalogue mais conservé en historique.
     */
    status: 'draft' | 'published' | 'archived';

    /** Si true, le produit est mis en avant (homepage, recommandations) */
    is_featured: boolean;

    // ── Tarification ─────────────────────────────

    /**
     * Prix barré utilisé pour afficher les promotions.
     * Exemple : compare_at_price: 59.99 + price: 49.99 → affiché "~~59,99€~~ 49,99€".
     * Utiliser null (et NON 0) quand aucune promotion n'est active.
     */
    compare_at_price: number | null;

    /**
     * Devise ISO 4217 (ex: "EUR", "USD").
     * Permet le support multi-devises futur.
     */
    currency: string;

    // ── Logistique & expédition ──────────────────

    /**
     * SKU (Stock Keeping Unit) — référence interne unique du produit.
     * Utilisé pour la gestion des stocks et les intégrations ERP.
     */
    sku: string;

    /**
     * GTIN / EAN-13 — code barre à 13 chiffres.
     * Obligatoire pour les flux Google Shopping et Amazon.
     * IMPORTANT : doit être une string de EXACTEMENT 13 chiffres (ex: "3760123456789").
     */
    gtin: string;

    /** Poids du colis en grammes (utilisé pour le calcul des frais de port) */
    weight: number;

    /** Dimensions du colis en centimètres */
    dimensions: ProductDimensions;

    // ── Avis clients ─────────────────────────────

    /**
     * Résumé dénormalisé des avis clients.
     * Mis à jour via Cloud Function à chaque nouvel avis.
     */
    reviews_summary: ReviewsSummary;

    // ── Variantes produit ────────────────────────

    /**
     * Liste des variantes du produit.
     * Tableau vide [] si le produit n'a pas de variantes.
     */
    variants: ProductVariant[];
}

// ── Collection: orders ────────────────────────

/**
 * Un article dénormalisé dans une commande.
 * Le nom et le prix sont figés au moment de l'achat
 * pour que l'historique ne change pas si le catalogue évolue.
 */
export interface OrderItem {
    /** ID du document produit dans la collection `products` */
    product_id: string;
    /** Nom du produit au moment de l'achat (dénormalisé) */
    product_name: string;
    /** Prix unitaire au moment de l'achat (dénormalisé) */
    unit_price: number;
    /** Quantité commandée */
    quantity: number;
}

/** Statuts possibles d'une commande */
export type OrderStatus = 'pending' | 'paid' | 'deposit_paid' | 'shipped' | 'delivered' | 'cancelled';

/**
 * Une commande client.
 * Collection Firestore : `orders`
 */
export interface Order {
    /** Identifiant du document Firestore (= session.id Stripe) */
    id?: string;
    /** UID Firebase du client (= clé de parents/{userId}) */
    customer_id?: string;
    parentId?: string;
    customerEmail?: string;
    customer_email?: string;
    /** Articles commandés (prix figés à l'achat) */
    items?: OrderItem[];
    /** Montant total en euros */
    total_amount?: number;
    amount_total?: number;
    amountTotal?: number;
    /** Statut actuel de la commande */
    status: OrderStatus;
    /** ID du PaymentIntent Stripe (renseigné par le backend) */
    stripe_payment_intent_id?: string;

    // ── Champs spécifiques aux réservations avec acompte ──
    /** Indique si la commande est une réservation avec acompte */
    isReservation?: boolean;
    /** Type de réservation ('deposit' = acompte de 30 €) */
    reservationType?: 'deposit' | 'full';
    /** Montant de l'acompte versé en euros (30.00 €) */
    depositAmount?: number;
    deposit_amount?: number;
    depositAmountCents?: number;
    /** Montant du solde restant dû pour le produit en euros (39.99 €) */
    balanceDue?: number;
    balance_due?: number;
    balanceDueCents?: number;
    /** Frais de livraison différés au solde en euros (4.90 €) */
    shippingFeeDue?: number;
    shipping_fee_due?: number;
    shippingFeeDueCents?: number;
    /** Montant total du solde dû (produit + livraison) en euros (44.89 €) */
    totalBalanceDue?: number;
    total_balance_due?: number;
    totalBalanceDueCents?: number;
    /** Statut du solde restant dû ('pending' | 'sending' | 'ambiguous' | 'payment_requested' | 'paid' | 'cancelled') */
    balanceStatus?: 'pending' | 'sending' | 'ambiguous' | 'payment_requested' | 'paid' | 'cancelled';
    balance_status?: 'pending' | 'sending' | 'ambiguous' | 'payment_requested' | 'paid' | 'cancelled';

    /** URL de la session de paiement Stripe pour le solde */
    balancePaymentUrl?: string;
    /** Identifiant de la session Stripe du solde */
    balanceSessionId?: string;
    /** Identifiant de notification Brevo (Message ID) prouvant la prise en charge par Brevo */
    balanceNotificationMessageId?: string;
    /** Date d'envoi / d'acceptation du lien de paiement du solde par Brevo */
    balanceNotificationSentAt?: string | Timestamp | any;
    /** Date d'échéance impérative de 30 jours pour le règlement du solde (CGV art. 5) */
    balanceDueDeadline?: string | Timestamp | any;
    /** Date effective de paiement et confirmation du solde */
    balancePaidAt?: string | Timestamp | any;
    /** Montant total réglé lors du solde en centimes */
    balanceAmountPaid?: number;

    /** Métadonnées de l'opération d'envoi en cours ou auditée (verrou préventif & réconciliation) */
    balanceOperation?: {
        operationId: string;
        startedAt: string;
        paymentUrl?: string;
        balanceSessionId?: string;
        shippingFee?: number;
        productBalance?: number;
        totalBalance?: number;
        recipientEmail?: string;
        destinationCountry?: string;
        adminEmail?: string;
        status?: 'in_progress' | 'completed' | 'failed' | 'abandoned' | 'accepted_time_uncertain';
        errorMessage?: string;
        brevoMessageId?: string;
        brevoAcceptedAt?: string;
        reconciledAt?: string;
        reconciledBy?: string;
        abandonedAt?: string;
        abandonedBy?: string;
        abandonNote?: string;
    };

    /** Historique des notifications de solde envoyées (audit et réessais sans doublon) */
    balanceNotificationsHistory?: Array<{
        sentAt: string;
        deadline: string;
        paymentUrl: string;
        shippingFee: number;
        totalBalance: number;
        recipientEmail: string;
        sentBy?: string;
        brevoMessageId?: string;
        reconciled?: boolean;
        reconciledNote?: string;
    }>;

    /** Date de création de la commande */
    created_at?: Timestamp | any;
    createdAt?: Timestamp | any;
}

// ── Collection: parents ────────────────────────

/**
 * Une adresse de livraison.
 * Sous-collection Firestore : `parents/{userId}/shipping_addresses`
 */
export interface ShippingAddress {
    /** Libellé de l'adresse (ex: "Maison", "Bureau") */
    label: string;
    /** Nom complet du destinataire */
    full_name: string;
    /** Numéro et nom de rue */
    street: string;
    /** Ville */
    city: string;
    /** Code postal */
    postal_code: string;
    /** Pays (ex: "FR") */
    country: string;
}

/**
 * Un profil parent.
 * Collection Firestore : `parents`
 * ID du document : UID Firebase Auth
 */
export interface Parent {
    /** Adresse email */
    email: string;
    /** Prénom du parent */
    firstName: string;
    /** Nom du parent */
    lastName: string;
    /** Date de création du compte */
    created_at: Timestamp;
}

// ── Collection: audios ────────────────────────

/**
 * Données SEO spécifiques à une histoire audio.
 * Permet de définir des balises <title> et meta description
 * différentes du titre/description principal du produit.
 */
export interface AudioSeo {
    /** Balise <title> de la page (60 caractères max recommandés) */
    title: string;
    /** Meta description (160 caractères max recommandés) */
    description: string;
    /** Mots-clés associés pour le référencement interne */
    keywords: string[];
}

/**
 * Résumé dénormalisé des avis pour une histoire audio.
 * Ce champ est mis à jour automatiquement par une Cloud Function
 * à chaque fois qu'un avis est soumis ou modifié.
 * NE JAMAIS mettre à jour ce champ directement côté client.
 */
export interface AudioReviewsSummary {
    /** Moyenne des notes (ex: 4.8 sur 5) */
    average_rating: number;
    /** Nombre total d'avis reçus */
    total_count: number;
}

/**
 * Une histoire audio du catalogue Naaya.
 * Collection Firestore : `audios`
 * ID du document : basé sur le slug (ex: "mystere-foret-enchantee")
 *
 * IMPORTANT — Sécurité du champ `full_audio_url` :
 * Ce champ contient l'URL Firebase Storage vers le fichier audio complet.
 * Il ne doit JAMAIS être exposé côté client sans vérification préalable.
 * L'accès doit être protégé par les Firebase Storage Rules ou une
 * Cloud Function qui génère une URL signée temporaire après avoir
 * confirmé que l'utilisateur a bien acheté l'histoire.
 */
export interface AudioStory {
    // ── Identité ─────────────────────────────────

    /** Identifiant URL-friendly (ex: "mystere-foret-enchantee") */
    slug: string;
    /** Titre de l'histoire affiché dans le catalogue */
    title: string;
    /** Description courte de l'histoire (affichée dans les listings) */
    description: string;
    /** Date de création du document */
    created_at: Timestamp;
    /** Date de dernière mise à jour */
    updated_at: Timestamp;

    // ── Auteur & Production ───────────────────────

    /** Auteur / scénariste de l'histoire */
    author: string;
    /** Nom du narrateur (voix de l'histoire) */
    narrator: string;

    // ── Média ────────────────────────────────────

    /** URL de l'image de couverture (affichée dans le catalogue et sur la page produit) */
    cover_image: string;
    /** URL d'un extrait audio public (30 à 60 secondes) pour la prévisualisation */
    preview_url?: string;

    // ── Métadonnées produit ───────────────────────

    /** Durée totale de l'histoire (ex: "15 minutes") */
    duration: string;
    /** Tranche d'âge conseillée (ex: "3 à 6 ans") */
    age: string;
    /** Univers thématique (ex: "Féerie", "Aventure", "Science-Fiction") */
    univers: string;

    // ── Catalogue & CMS ──────────────────────────

    /**
     * Statut de publication de l'histoire.
     * - 'draft'    : brouillon, non visible dans le catalogue.
     * - 'published': visible et achetable par les clients.
     * - 'archived' : retirée du catalogue mais conservée en base.
     */
    status: 'draft' | 'published' | 'archived';

    /** Si true, l'histoire est mise en avant (homepage, carrousels) */
    is_featured: boolean;

    /**
     * Si true, l'histoire est accessible gratuitement.
     * Utiliser pour les lead magnets et l'acquisition de nouveaux utilisateurs.
     */
    is_free: boolean;

    // ── SEO ──────────────────────────────────────

    /** Balises SEO spécifiques à la page de cette histoire */
    seo: AudioSeo;

    // ── E-commerce & Modèle économique ───────────

    /** Prix de vente en euros */
    price: number;

    /**
     * Prix barré pour les promotions.
     * Exemple : compare_at_price: 7.99 + price: 4.99 → "~~7,99€~~ 4,99€"
     * Utiliser null (et NON 0) quand aucune promotion n'est active.
     */
    compare_at_price: number | null;

    /** Devise ISO 4217 (ex: "EUR") */
    currency: string;

    /**
     * Modèle d'accès au contenu.
     * - 'buy_once'          : achat unique, accès permanent.
     * - 'subscription_only' : accessible uniquement aux abonnés.
     * - 'both'              : achetable à l'unité ou inclus dans l'abonnement.
     */
    purchase_type: 'buy_once' | 'subscription_only' | 'both';

    // ── Contenu audio (produit numérique) ────────

    /** Langue de l'histoire (code BCP 47 — ex: "fr", "en") */
    language: string;

    /** Format du fichier audio (ex: "mp3", "aac") */
    audio_format: string;

    /** Taille du fichier audio complet en kilooctets */
    file_size_kb: number;

    /**
     * URL Firebase Storage vers le fichier audio complet.
     * ⚠️ SÉCURITÉ CRITIQUE : Ce champ ne doit JAMAIS être
     * exposé directement côté client. L'accès doit être
     * contrôlé via une Cloud Function qui génère une URL
     * signée temporaire après vérification de l'achat.
     */
    full_audio_url: string;

    // ── Taxonomie & Découverte ────────────────────

    /** Catégorie principale (ex: "conte", "aventure", "fantastique", "éducatif") */
    category: string;

    /** Mots-clés pour la recherche interne (ex: ["forêt", "animaux", "nuit"]) */
    tags: string[];

    /** Valeurs transmises aux enfants (ex: ["courage", "amitié", "famille", "diversité"]) */
    themes: string[];

    // ── Identifiant standard ──────────────────────

    /**
     * ISRC — International Standard Recording Code (norme ISO 3901).
     * Format : "CC-XXX-YY-NNNNN" (ex: "FR-NA1-26-00001").
     * Indispensable si les histoires sont distribuées sur
     * des plateformes tierces (Spotify, Apple Music, Deezer).
     */
    isrc: string;

    // ── Performance NoSQL (dénormalisé) ──────────

    /**
     * Résumé des avis clients, dénormalisé dans le document
     * pour éviter des lectures de sous-collections à chaque affichage.
     * Mis à jour automatiquement par une Cloud Function.
     */
    reviews_summary: AudioReviewsSummary;

    /**
     * Nombre total de lectures de cette histoire.
     * MIS À JOUR UNIQUEMENT VIA CLOUD FUNCTION — jamais côté client.
     */
    play_count: number;

    // ── Relations Cross-sell ──────────────────────

    /**
     * IDs d'histoires du même univers ou de la même tranche d'âge.
     * Utilisé pour la section "Vous aimerez aussi" sur la page produit.
     */
    related_stories: string[];

    /**
     * IDs des boîtes à histoires Naaya qui contiennent cette histoire.
     * Permet de faire le lien entre le catalogue audio et le produit physique.
     */
    box_ids: string[];
}
