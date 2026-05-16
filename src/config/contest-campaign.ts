export interface ContestPrize {
  id: string;
  title: string;
  winners: string;
  description: string;
  imageUrl: string;
  tag: string;
  highlightedText?: string;
  highlightColor?: string; // e.g. "text-accent-primary" or "text-secondary"
}

export interface ContestRule {
  id: string;
  title: string;
  content: string;
}

export interface ContestCampaign {
  id: string;
  tagline: string;
  title: string;
  description: string;
  heroImage: string;
  heroImageCaption: string;
  visionTagline: string;
  visionTitle: string;
  visionDescription: string;
  visionFeatures: { id: string; title: string; description: string }[];
  prizesTagline: string;
  prizesTitle: string;
  prizes: ContestPrize[];
  booksTitle?: string;
  books?: { title: string; publisher: string; description: string }[];
  rulesTitle: string;
  rulesDescription: string;
  rules: ContestRule[];
  rulesVersion: string;
  privacyVersion: string;
}

export const falfaCampaign: ContestCampaign = {
  id: "falfa",
  tagline: "JEU CONCOURS SPÉCIAL FALFA",
  title: "GAGNEZ DES LOTS EXCEPTIONNELS",
  description: "naaya s'associe au Festival Africain du Livre et du Film d’Animation (FALFA) pour célébrer la culture, la littérature et l'imaginaire. Tentez de remporter des trésors uniques, où le livre et l'artisanat se rencontrent pour faire vibrer la culture africaine.",
  heroImage: "https://lh3.googleusercontent.com/aida/ADBb0uin_SRUJdeuup4A0MIXdg9-rGN1PuBmCE_HfipSfc9l0bTciRH9sfo63RISmgzolz581YzrYcBjGXGBdEQQK5i4Q7olVktVw74wgUtHEz_l572Q1ek3JbwzlbOIfcMNXapWkXfVGOmOSG3Z7wPyErBm_h5U-cAz5n_3H6hFGzSPG7lKODSTS3bEdppo_uHSVyzLXMiFNDk89haqQ8uSCniknfAzGSKiMYgkL_VQxSmqaEF92meI5D6c3XQ",
  heroImageCaption: "FIG 01. THE MODERN GRIOT / DIGITAL ARCHIVE",
  visionTagline: "Notre Vision",
  visionTitle: "Honorer\nle griot\nmoderne",
  visionDescription: "Notre mission est de recréer ce lien viscéral avec nos racines, en offrant un pont entre les récits ancestraux et l'expérience contemporaine.",
  visionFeatures: [
    {
      id: "01",
      title: "L'Art de l'Animation",
      description: "Comme au FALFA, nous célébrons le mouvement et le récit visuel qui donnent vie à nos contes ancestraux.",
    },
    {
      id: "02",
      title: "Livres & Objets",
      description: "Des trésors uniques soigneusement sélectionnés pour éveiller votre imagination et nourrir votre esprit.",
    },
    {
      id: "03",
      title: "Transmission Culturelle",
      description: "Créer des moments de partage intergénérationnels autour de notre héritage commun.",
    }
  ],
  prizesTagline: "Récompenses",
  prizesTitle: "Les lots\nà gagner",
  prizes: [
    {
      id: "01",
      tag: "LOT .01",
      winners: "Gagnants 1, 2 et 3",
      title: "Carte cadeau",
      description: "Une valeur de 50€ (par gagnant)",
      imageUrl: "/images/gift_card_bw.png"
    },
    {
      id: "02",
      tag: "LOT .02",
      winners: "Gagnants 4, 5 et 6",
      title: "ouvrage Africain",
      description: "Une <strong class=\"font-medium text-secondary\">pépite</strong> par gagnant",
      imageUrl: "/images/african_books_bw.png"
    }
  ],
  booksTitle: "Les ouvrages à gagner",
  books: [
    {
      title: "c'est l'afrique que j'aime",
      publisher: "Issalane Éditions",
      description: "Le cahier \"C'est l'Afrique que j'aime - Mots croisés\", propose plus de 50 grilles et jeux éducatifs sur l'Afrique et sa richesse culturelle."
    },
    {
      title: "Contes sous le Baobab",
      publisher: "Cahela",
      description: "Un recueil de sagesse ancestrale revisité pour les générations futures."
    },
    {
      title: "Chroniques du Griot",
      publisher: "Lukeba",
      description: "Une épopée graphique captivante au cœur de l'imaginaire africain."
    }
  ],
  rulesTitle: "Règlement du jeu concours",
  rulesDescription: "Veuillez prendre connaissance des conditions de notre jeu concours.",
  rules: [
    { id: "1", title: "1. ORGANISATEUR", content: "Le présent jeu-concours est organisé par la société naaya S.A.S au capital de 7000 €, dont le siège social est situé au 72 RUE DES JACOBINS 80000 AMIENS, immatriculée au RCS d'Amiens sous le numéro 99503016000015." },
    { id: "2", title: "2. DATES DU CONCOURS", content: "Le jeu se déroule du 19/05/2026 au 18/06/2026 à 17h00 (heure de Paris). Toute participation enregistrée après cette date ne sera pas prise en compte." },
    { id: "3", title: "3. CONDITIONS DE PARTICIPATION", content: "Ce jeu est gratuit et sans obligation d’achat. Il est ouvert à toute personne physique majeure résidant en France métropolitaine. Une seule participation par foyer (même nom, même adresse email) est autorisée. Pour valider sa participation, l'utilisateur doit : S'abonner aux comptes Instagram @naaya_histoires et @falfa_bordeaux, aimer la publication et remplir intégralement le formulaire de participation sur cette page." },
    { id: "4", title: "4. DOTATIONS", content: "Les lots ne sont ni échangeables, ni remboursables, ni modifiables." },
    { id: "5", title: "5. DÉSIGNATION DES GAGNANTS", content: "Un tirage au sort désignera les gagnants parmi les participants ayant validé toutes les étapes." },
    { id: "6", title: "6. PROTECTION DES DONNÉES", content: "Les données collectées sont utilisées uniquement dans le cadre de ce concours." },
    { id: "7", title: "7. DÉCHARGE META", content: "Cette promotion n'est pas gérée ou parrainée par Instagram ou Facebook." },
    { id: "8", title: "8. LITIGES", content: "La participation implique l'acceptation entière et sans réserve du présent règlement." }
  ],
  rulesVersion: "v1.0-2026",
  privacyVersion: "v1.0-2026",
};

// Map of all campaigns for backend validation
export const campaigns: Record<string, ContestCampaign> = {
  falfa: falfaCampaign,
};

// Select the current active campaign here
export const currentCampaign = falfaCampaign;
