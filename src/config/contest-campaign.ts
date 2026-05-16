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
      description: "Une <strong class=\"font-medium text-[#1a281f]\">pépite</strong> par gagnant",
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
      title: "La légende de Thessaba",
      publisher: "Cahela",
      description: "À l’origine, quand les Esprits et les Hommes vivaient en harmonie, ces derniers reçurent la protection du monde spirituel. Mais les humains étant ce qu’ils sont, ils s’autodétruisirent avec leur vanité et leur soif de pouvoir..."
    },
    {
      title: "Elikya Origins",
      publisher: "Lukeba",
      description: "Elikya Origins est un univers narratif et visuel développé autour du manga, qui mêle influences africaines et codes du storytelling japonais."
    }
  ],
  rulesTitle: "Règlement du jeu concours",
  rulesDescription: "Veuillez prendre connaissance des conditions de notre jeu concours.",
  rules: [
    { 
      id: "1", 
      title: "1. ORGANISATEUR", 
      content: "Le présent jeu-concours est organisé par la société naaya S.A.S au capital de 7000 €, dont le siège social est situé au 72 RUE DES JACOBINS 80000 AMIENS, immatriculée au RCS d'Amiens sous le numéro 99503016000015." 
    },
    { 
      id: "2", 
      title: "2. DATES DU CONCOURS", 
      content: "Le jeu se déroule du 19/05/2026 au 18/06/2026 à 17h00 (heure de Paris). Toute participation enregistrée après cette date ne sera pas prise en compte." 
    },
    { 
      id: "3", 
      title: "3. CONDITIONS DE PARTICIPATION", 
      content: "Ce jeu est gratuit et sans obligation d’achat. Il est ouvert à toute personne physique majeure résidant en France métropolitaine. Une seule participation par foyer (même nom, même adresse email) est autorisée.<br/><br/>Pour valider sa participation, l'utilisateur doit :<ul class=\"list-disc pl-5 mt-2 space-y-1\"><li>S'abonner aux comptes Instagram @naaya_histoires et @falfa_bordeaux.</li><li>Aimer la publication et remplir intégralement le formulaire de participation sur cette page.</li></ul>" 
    },
    { 
      id: "4", 
      title: "4. DOTATIONS (Valeur totale : env. 200€)", 
      content: "Sont mis en jeu 6 lots individuels attribués à 6 gagnants différents :<ul class=\"list-disc pl-5 mt-2 space-y-1\"><li>Lots 1, 2 et 3 : Une carte cadeau naaya d'une valeur de 50€.</li><li>Lots 4, 5 et 6 : Une bande dessinée africaine sélectionnée par le festival FALFA.</li></ul><br/>Les lots ne peuvent être échangés contre leur valeur en espèces ou contre d'autres lots." 
    },
    { 
      id: "5", 
      title: "5. DÉSIGNATION DES GAGNANTS", 
      content: "Le tirage au sort sera effectué de manière aléatoire le 20/06/2026 parmi l'ensemble des formulaires valides reçus.<br/><br/>Les gagnants seront contactés directement par email dans un délai de 72h après le tirage. Sans réponse de leur part sous 7 jours, le lot sera remis en jeu." 
    },
    { 
      id: "6", 
      title: "6. PROTECTION DES DONNÉES (RGPD)", 
      content: "Les informations collectées (nom, prenom, email) sont nécessaires pour l'enregistrement de la participation et la gestion du tirage au sort.<br/><br/>En cochant la case de consentement, les participants acceptent d'être inscrits sur la liste d'attente de naaya pour recevoir des informations sur le lancement de la boîte à histoires.<br/><br/>Conformément au RGPD, vous disposez d'un droit d'accès, de rectification et de suppression de vos données en écrivant à : contact@my-naaya.com" 
    },
    { 
      id: "7", 
      title: "7. DÉCHARGE DE RESPONSABILITÉ META", 
      content: "Ce jeu n'est ni organisé, ni sponsorisé, ni géré, ni associé à Instagram ou Facebook (Meta). En participant, vous déchargez Meta de toute responsabilité concernant ce concours." 
    },
    { 
      id: "8", 
      title: "8. LITIGES", 
      content: "Le présent règlement est soumis à la loi française. Tout litige né à l'occasion de ce jeu fera l'objet d'une tentative de règlement à l'amiable avant toute procédure judiciaire." 
    }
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
