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
      description: "Une valeur de",
      highlightedText: "50€ (par gagnant)",
      highlightColor: "text-accent-primary",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAEM53N84ateHH1PC5NIMjoU7om8vvMb7vS6ug4VUNXcrR4yhR95XML1STYpbD49AaLwx3Cp0vxwG4fZcknYGvVjSLSaPhETFK2zZOQUn4_Bgyu_dOjIWXpJlCK7b8r22_mxk8XHvUKcqrEGb-Gor648TWkFqcq88O0DsIFnHr0xOcwZIaQS1Cg-uEKMgD1Q_phoHOpYth8qcnP6pLlE3rUg6YaZNlkkqCXWyuHJe_AxQ4yiT4F3kE7oFxrxpTNiQNblF9X2Hu5RyE"
    },
    {
      id: "02",
      tag: "LOT .02",
      winners: "Gagnants 4, 5 et 6",
      title: "ouvrage Africain",
      description: "Une <strong class=\"font-medium text-secondary\">pépite</strong> par gagnant",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtG64U9kLvcT64ndVxT53qAK9k6PbJki61Ykob-AuIQxBKowm6rEYNnKObr-0iyiVcbyuGNSApFIzFA2x3SWzdurF7Eh8F_-T4dOS43OwAn0cvvCi2-oUXUYkSw4r9ExTHyaQqcQ66clk__NDkvEgyO5e9AaFf9HvVWMR-rbZz4H7VXDiYTk373-FB8ylMD2M_DRAn2lYbzvVLZ6NH5begBuy0dK3BuLBVhNJzOa_DtHsIC7_zUiB1O7lHN7Zr6yREP8JKwDpbhGs"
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
    { id: "1", title: "1. ORGANISATEUR", content: "NAAYA, marque déposée, organise ce jeu concours gratuit sans obligation d'achat." },
    { id: "2", title: "2. DATES DU CONCOURS", content: "Le concours se déroule pendant toute la durée du festival FALFA." },
    { id: "3", title: "3. CONDITIONS DE PARTICIPATION", content: "Ce jeu est ouvert à toute personne physique majeure résidant en France métropolitaine." },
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
