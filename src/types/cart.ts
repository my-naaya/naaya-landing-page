// =============================================
// Types du Panier — naaya E-Commerce
// =============================================
// Ces interfaces décrivent la structure des articles
// dans le panier et les actions possibles.
// =============================================

/**
 * Détails de personnalisation pour une boîte à histoires Naaya.
 * Permet d'associer un conte sur-mesure à une boîte physique commandée.
 */
export interface StoryCustomization {
  /** Prénom de l'enfant bénéficiaire */
  childName?: string;
  /** Titre attribué au conte */
  storyTitle?: string;
  /** Texte intégral ou extrait du conte généré */
  storyText?: string;
  /** Région ou culture choisie (ex: Afrique, Asie...) */
  culture?: string;
  /** Thème central (ex: Animaux, Courage...) */
  theme?: string;
  /** Tranche d'âge cible (ex: 3-5 ans, 6-8 ans) */
  ageGroup?: string;
}

/**
 * Un article dans le panier.
 * Contient les infos dénormalisées du produit
 * (prix figé au moment de l'ajout).
 */
export interface CartItem {
  /** Identifiant unique du produit (ou de l'exemplaire personnalisé) */
  id: string;
  /** Nom du produit affiché */
  name: string;
  /** Prix unitaire en euros */
  price: number;
  /** Quantité dans le panier */
  quantity: number;
  /** URL de l'image du produit */
  image: string;
  /** Personnalisation optionnelle pour la conteuse */
  customization?: StoryCustomization;
}

/**
 * Actions possibles sur le panier.
 * Utilisées par le reducer dans CartContext.
 */
export type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string }         // payload = id du produit
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: CartItem[] };

/**
 * Interface du contexte Cart exposé aux composants.
 */
export interface CartContextType {
  /** Liste des articles dans le panier */
  items: CartItem[];
  /** Ajouter un article (si déjà présent sans personnalisation, augmente la quantité) */
  addItem: (item: CartItem) => void;
  /** Supprimer un article par son id */
  removeItem: (id: string) => void;
  /** Modifier la quantité d'un article */
  updateQuantity: (id: string, quantity: number) => void;
  /** Vider tout le panier */
  clearCart: () => void;
  /** Nombre total d'articles */
  totalItems: number;
  /** Montant total en euros */
  totalPrice: number;
}

/** Seuil de livraison gratuite en euros */
export const FREE_SHIPPING_THRESHOLD = 80;

/** Frais de livraison standard en euros */
export const SHIPPING_COST = 4.90;
