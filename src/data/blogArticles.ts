// ==========================================================
// Base de données éditoriale du blog naaya
// Source unique de vérité (SSOT) pour le hub SEO et les articles
// ==========================================================

export interface BlogCategory {
    id: string;
    slug: string;
    name: string;
    description: string;
    icon: string;
    badgeBg: string;
    badgeText: string;
}

export interface BlogPostSection {
    title: string;
    paragraphs: string[];
}

export interface ExternalSource {
    title: string;
    organization: string;
    url: string;
    year?: string;
    description: string;
}

export interface BlogPost {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    categorySlug: string;
    image: string;
    date: string;
    readTime: string;
    author: {
        name: string;
        role: string;
        avatar?: string;
    };
    featured?: boolean;
    sources?: ExternalSource[];
    content: {
        intro: string;
        sections: BlogPostSection[];
        conclusion: string;
    };
}

export const BLOG_CATEGORIES: BlogCategory[] = [
    {
        id: "vie-sans-ecran",
        slug: "vie-sans-ecran",
        name: "Vie sans écran",
        description: "Des astuces simples et concrètes pour désencombrer le quotidien des enfants et réenchanter leur temps libre loin des tablettes.",
        icon: "🌿",
        badgeBg: "bg-emerald-100",
        badgeText: "text-emerald-800",
    },
    {
        id: "rituel-du-coucher",
        slug: "rituel-du-coucher",
        name: "Rituel du coucher",
        description: "Des rituels apaisants et des conseils bienveillants pour transformer l'endormissement en un moment de calme et de complicité.",
        icon: "🌙",
        badgeBg: "bg-amber-100",
        badgeText: "text-amber-800",
    },
    {
        id: "histoires-contes-du-monde",
        slug: "histoires-contes-du-monde",
        name: "Histoires & contes du monde",
        description: "Un tour du monde des mythes, traditions et récits oraux pour éveiller l'ouverture culturelle des petits explorateurs.",
        icon: "🌍",
        badgeBg: "bg-orange-100",
        badgeText: "text-orange-800",
    },
    {
        id: "imagination-developpement",
        slug: "imagination-developpement",
        name: "Imagination & développement",
        description: "Tout comprendre sur les bienfaits de l'écoute audio sur le langage, la concentration et la créativité des enfants.",
        icon: "✨",
        badgeBg: "bg-sky-100",
        badgeText: "text-sky-800",
    },
    {
        id: "coulisses-naaya",
        slug: "coulisses-naaya",
        name: "Coulisses naaya",
        description: "Découvrez la fabrication éco-conçue, nos choix de matériaux biosourcés sans bois et l'aventure humaine de notre conteuse.",
        icon: "🛠️",
        badgeBg: "bg-stone-200",
        badgeText: "text-stone-800",
    },
];

export const BLOG_POSTS: BlogPost[] = [
    {
        id: 1,
        slug: "comment-eloigner-son-enfant-des-ecrans-sans-conflit",
        title: "Comment éloigner son enfant des écrans sans conflit : 5 alternatives concrètes",
        excerpt: "Découvrez des méthodes bienveillantes pour réduire le temps d'écran des petits sans crise de larmes, en redonnant vie à leur créativité autonome.",
        category: "Vie sans écran",
        categorySlug: "vie-sans-ecran",
        image: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Blog%2F5-alternatives-concretes-naaya.webp?alt=media&token=e8979bbf-e779-42a8-858a-a262dfec5de1",
        date: "14 novembre 2026",
        readTime: "6 min",
        featured: true,
        author: {
            name: "Swen RAVELONTSALAMA",
            role: "Pédagogie & éveil audio",
            avatar: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Charte%20graphique%2FSwen.webp?alt=media&token=fb5bee5c-4fbd-43d0-9e8e-5ef05af29385",
        },
        sources: [
            {
                title: "Rapport de la Commission d'experts sur les écrans chez les enfants",
                organization: "Présidence de la République Française / Vie Publique",
                url: "https://www.vie-publique.fr/rapport/293994-enfants-et-ecrans-la-recherche-du-temps-perdu",
                year: "2024",
                description: "Recommandations officielles préconisant zéro écran avant 3 ans et un usage très encadré jusqu'à 6 ans.",
            },
            {
                title: "Directives sur l'activité physique, le comportement sédentaire et le sommeil pour les enfants de moins de 5 ans",
                organization: "Organisation Mondiale de la Santé (OMS)",
                url: "https://www.who.int/fr/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more",
                year: "2019",
                description: "Fixe le seuil maximal à zéro écran avant 2 ans, et moins d'une heure par jour entre 2 et 4 ans.",
            },
            {
                title: "Étude d'imagerie cérébrale sur l'écoute d'histoires comparée aux écrans (Dr John Hutton)",
                organization: "American Academy of Pediatrics (Pediatrics)",
                url: "https://pubmed.ncbi.nlm.nih.gov/26260716/",
                year: "2015",
                description: "Met en évidence l'effet 'Goldilocks' : l'audio active la connectivité cérébrale du langage et de l'imagerie mentale, alors que la vidéo passive la court-circuite.",
            },
            {
                title: "Cohorte ELFE : L'exposition aux écrans des enfants en France",
                organization: "Santé Publique France & Inserm",
                url: "https://www.santepubliquefrance.fr/determinants-de-sante/climat-et-sante/etude-elfe",
                year: "2023",
                description: "Mesure l'impact direct du temps d'écran matinal et du coucher sur les retards de langage et les difficultés d'attention.",
            },
        ],
        content: {
            intro: "À 18h30, le retour de la crèche ou de l'école est souvent le moment le plus dense de la journée. Entre la préparation du repas, le bain et la fatigue accumulée, allumer la télévision ou prêter son smartphone apparaît comme la seule façon d'obtenir un quart d'heure de répit. Pourtant, quand vient le moment d'éteindre, la crise de larmes éclate presque immanquablement. L'objectif n'est pas de culpabiliser les familles, mais de comprendre ce qui se joue dans le cerveau de l'enfant pour proposer des alternatives apaisantes et faciles à tenir au quotidien.",
            sections: [
                {
                    title: "Que disent les données scientifiques sur l'exposition précoce ?",
                    paragraphs: [
                        "D'après les [recommandations officielles de l'OMS](https://www.who.int/fr/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more), aucun écran ne devrait être proposé avant l'âge de 2 ans, et l'exposition doit rester inférieure à 60 minutes par jour pour les enfants de 2 à 5 ans.",
                        "En France, le [rapport de la commission d'experts sur les écrans (avril 2024)](https://www.vie-publique.fr/rapport/293994-enfants-et-ecrans-la-recherche-du-temps-perdu) a confirmé cette urgence : avant 6 ans, l'exposition numérique passive fragmente l'attention, réduit de 80% les échanges verbaux spontanés entre parents et enfants, et perturbe la construction de la motricité fine.",
                        "Ce constat n'est pas une fatalité. Les enfants ne réclament pas l'écran par passion pour la technologie, mais par besoin d'évasion, d'histoires et de stimulation après une journée de contraintes collectives.",
                    ],
                },
                {
                    title: "Pourquoi l'arrêt brutal déclenche des tempêtes émotionnelles",
                    paragraphs: [
                        "Les vidéos pour enfants utilisent des montages ultra-rapides (un plan toutes les 2 à 4 secondes), des saturations de couleurs primaires et des bruitages continus. Ce flux visuel maintient le circuit cérébral de la récompense sous tension permanente par de micro-décharges de dopamine.",
                        "Lorsqu'un parent coupe l'écran, ce n'est pas un caprice d'enfant gâté qui se produit, mais une chute brutale de stimulation neurochimique. L'enfant se sent submergé par le vide sensoriel immédiat.",
                        "Pour désamorcer ces crises, la règle d'or consiste à ne jamais couper brutalement sans relais, mais à créer une passerelle sensorielle vers un univers sonore ou tactile.",
                    ],
                },
                {
                    title: "Le son : un relais puissant validé par les neurosciences",
                    paragraphs: [
                        "Dans une [étude clinique menée en imagerie par résonance magnétique (IRM) par le Dr John Hutton](https://pubmed.ncbi.nlm.nih.gov/26260716/) au Cincinnati Children's Hospital, les chercheurs ont comparé le cerveau d'enfants écoutant une histoire audio, regardant un livre illustré ou regardant un dessin animé.",
                        "Leur conclusion est sans appel : l'audio offre un équilibre parfait, baptisé 'l'effet Boucle d'Or' (The Goldilocks Effect). Contrairement à l'écran passif qui impose ses images toutes faites, l'écoute sonore stimule la connectivité fonctionnelle entre les réseaux du langage et les zones de l'imagerie mentale. L'enfant fabrique son propre film intérieur à son propre rythme.",
                        "C'est la raison d'être d'une [boîte à histoires audio sans écran](/boutique/) : elle apporte la magie du récit et le plaisir de l'autonomie, sans aucune onde en fonctionnement et sans la captologie visuelle des tablettes.",
                    ],
                },
                {
                    title: "5 alternatives concrètes à tester dès ce soir",
                    paragraphs: [
                        "1. Le coin d'écoute autonome : disposez deux gros coussins au sol avec une boîte à histoires audio à hauteur d'enfant. L'enfant peut lancer seul son récit sans avoir besoin de manipuler un téléphone parental.",
                        "2. Le bac sensoriel minute : versez un paquet de lentilles ou de riz cru dans une boîte à chaussures avec deux cuillères et quelques petits animaux en tissu. Cette activité tactile occupe les 3-6 ans pendant 30 à 45 minutes sans le moindre écran.",
                        "3. Le dessin d'ambiance : proposez à votre enfant de dessiner ce qu'il entend pendant qu'un conte musical se joue en fond sonore.",
                        "4. La boîte à trésors de récupération : gardez des boîtes d'œufs vides, des rouleaux de carton et de la pâte à modeler végétale pour stimuler la manipulation spontanée.",
                        "5. La participation active au dîner : écosser des petits pois, déchirer les feuilles de salade ou laver les tomates cerises comble le besoin d'action et valorise l'enfant au cœur de la vie de famille.",
                    ],
                },
                {
                    title: "Remplacer l'injonction par une transition prévisible",
                    paragraphs: [
                        "Pour les jours où un dessin animé a été autorisé, annoncez la fin avant le début : 'Aujourd'hui, c'est un seul épisode de 10 minutes. Quand il se termine, nous allumons l'histoire audio du petit koala ensemble'.",
                        "Utilisez un repère visuel comme un minuteur mécanique sans bip strident. En sachant exactement ce qui va se passer, l'enfant n'a plus l'impression de subir une décision arbitraire.",
                    ],
                },
            ],
            conclusion: "Éloigner les enfants des écrans ne demande pas de devenir un parent parfait. Chaque histoire écoutée au calme, chaque minute de jeu libre au sol et chaque conte partagé construit un sanctuaire d'imaginaire et d'attention durable pour toute sa vie d'adulte.",
        },
    },
    {
        id: 2,
        slug: "rituel-du-coucher-calme-histoires-audio",
        title: "Rituel du coucher calme : transformer l'heure du dodo grâce à l'audio",
        excerpt: "Un coucher sans tension ni négociation : comment la voix et l'imaginaire audio aident l'enfant à relâcher la pression de la journée et à s'endormir sereinement.",
        category: "Rituel du coucher",
        categorySlug: "rituel-du-coucher",
        image: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Blog%2FRituel-du-coucher-calme-naaya.webp?alt=media&token=93241da2-aa58-4b0b-85fc-5d19270b64c1",
        date: "10 novembre 2026",
        readTime: "5 min",
        featured: false,
        author: {
            name: "Swen RAVELONTSALAMA",
            role: "Pédagogie & éveil audio",
            avatar: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Charte%20graphique%2FSwen.webp?alt=media&token=fb5bee5c-4fbd-43d0-9e8e-5ef05af29385",
        },
        sources: [
            {
                title: "Dossier scientifique : Sommeil, rythmes circadiens et lumière bleue",
                organization: "Inserm (Institut National de la Santé et de la Recherche Médicale)",
                url: "https://www.inserm.fr/dossier/sommeil/",
                year: "2023",
                description: "Détaille l'action de la lumière bleue sur les récepteurs à mélanopsine et le blocage de la mélatonine chez le jeune enfant dont le cristallin est translucide.",
            },
            {
                title: "Recommandations pour le sommeil de l'enfant",
                organization: "Société Française de Recherche et Médecine du Sommeil (SFRMS)",
                url: "https://sfrms-sommeil.org",
                year: "2022",
                description: "Préconise l'instauration d'un rituel régulier de 20 minutes sans écran et dans une pénombre progressive.",
            },
        ],
        content: {
            intro: "À 20h00, la fatigue des parents rencontre souvent l'excitation des enfants. Plutôt que de glisser doucement vers le sommeil, les petits demandent un verre d'eau supplémentaire, un dernier câlin ou se relèvent sans cesse. Cette résistance n'est pas de la provocation : la tombée de la nuit active chez le tout-petit l'angoisse de la séparation et du noir. Un rituel audio bien pensé agit comme un cocon rassurant.",
            sections: [
                {
                    title: "L'impact biologique de la lumière bleue sur l'endormissement",
                    paragraphs: [
                        "Les recherches publiées par [l'Inserm sur les mécanismes du sommeil](https://www.inserm.fr/dossier/sommeil/) rappellent que le cristallin de l'enfant de moins de 10 ans est parfaitement clair et laisse passer 70 à 80% du spectre de la lumière bleue des diodes électroluminescentes.",
                        "Lorsqu'un enfant regarde un écran le soir, son cerveau reçoit le signal biologique du plein midi. La sécrétion de mélatonine (l'hormone qui induit le sommeil naturel) est retardée en moyenne de 30 à 45 minutes, provoquant agitation et réveils nocturnes répétés.",
                        "Supprimer tout écran 90 minutes avant le coucher est le premier levier médical pour retrouver des nuits calmes.",
                    ],
                },
                {
                    title: "Comment la voix et le paysage sonore apaisent le système nerveux",
                    paragraphs: [
                        "Une voix contée posée, accompagnée de musiques douces ou de bruits de la nature (pluie fine, ressac marin), active le système nerveux parasympathique responsable du ralentissement cardiaque et de la décontraction musculaire.",
                        "Les yeux de l'enfant peuvent se fermer dans la pénombre, tandis que son attention reste captée par l'histoire. Il ne lutte plus contre ses pensées anxiogènes : le fil sonore le guide naturellement vers l'endormissement.",
                    ],
                },
                {
                    title: "Le rituel des 4 étapes pour une chambre sereine",
                    paragraphs: [
                        "1. L'abaissement des lumières : tamisez la chambre dès 19h45 avec une veilleuse à lumière chaude (orangée ou rouge).",
                        "2. Le vidage de sac émotionnel : invitez l'enfant à raconter un souvenir agréable et un moment plus difficile de sa journée pour apaiser son esprit.",
                        "3. Le conte audio : posez la conteuse sur la commode, réglez le son à bas volume et laissez l'histoire démarrer.",
                        "4. La phrase d'ancrage invariable : répétez chaque soir la même phrase de réassurance ('Tu es en sécurité, je suis juste à côté, bonne nuit mon grand explorateur').",
                    ],
                },
            ],
            conclusion: "La voix d'une histoire du soir ne remplace pas la présence des parents, elle la prolonge avec douceur jusqu'au cœur des rêves.",
        },
    },
    {
        id: 3,
        slug: "contes-du-monde-pour-enfants-ouverture-culturelle",
        title: "Pourquoi raconter des contes du monde aide les enfants à grandir",
        excerpt: "Au-delà des histoires classiques, découvrez comment les mythes et légendes d'Afrique, d'Asie et des Amériques ouvrent l'esprit de nos enfants à la diversité.",
        category: "Histoires & contes du monde",
        categorySlug: "histoires-contes-du-monde",
        image: "/images/Litterature-culture-afrique-naaya.webp",
        date: "05 novembre 2026",
        readTime: "6 min",
        featured: false,
        author: {
            name: "Swen RAVELONTSALAMA",
            role: "Pédagogie & éveil audio",
            avatar: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Charte%20graphique%2FSwen.webp?alt=media&token=fb5bee5c-4fbd-43d0-9e8e-5ef05af29385",
        },
        sources: [
            {
                title: "Traditions et expressions orales, y compris la langue comme vecteur du patrimoine",
                organization: "UNESCO (Patrimoine Culturel Immatériel)",
                url: "https://ich.unesco.org/fr/traditions-et-expressions-orales-00053",
                year: "2021",
                description: "Reconnaît la tradition orale comme un pilier fondamental de la transmission des valeurs de respect et de dialogue interculturel.",
            },
        ],
        content: {
            intro: "De nombreux rayons de librairie jeunesse restent cantonnés aux mêmes récits européens réécrits des dizaines de fois. Pourtant, notre humanité a tissé des milliers de mythes fondateurs à travers tous les continents. Faire entendre ces récits oraux dès l'enfance forge un regard curieux et bienveillant sur l'altérité.",
            sections: [
                {
                    title: "La tradition orale : une école d'écoute et d'humanité",
                    paragraphs: [
                        "Comme le souligne [l'UNESCO dans ses programmes de sauvegarde des traditions orales](https://ich.unesco.org/fr/traditions-et-expressions-orales-00053), les contes populaires ne sont pas de simples divertissements. Ils incarnent la mémoire collective, l'humour, le respect des aînés et le lien sacré avec le vivant.",
                        "En Afrique subsaharienne, les fables autour d'Anansi l'araignée ou des animaux de la savane enseignent que la ruse et l'intelligence triomphent toujours de la force brute. En Océanie ou dans les Andes, les légendes racontent comment l'homme doit prendre soin de la Terre nourricière.",
                    ],
                },
                {
                    title: "Déconstruire les stéréotypes avant l'âge de 6 ans",
                    paragraphs: [
                        "La recherche en psychologie du développement montre que les biais implicites commencent à se former dès 3 ou 4 ans, lorsque l'enfant classe le monde selon ce qui lui est familier et ce qui lui est étranger.",
                        "En intégrant des récits multiculturels dans son quotidien sonore, avec des sonorités d'instruments traditionnels (kora, oud, flûte de pan, balafon), la diversité cesse d'être une notion abstraite : elle devient familière, chaleureuse et belle.",
                    ],
                },
                {
                    title: "Le choix de récits authentiques racontés par des conteurs natifs",
                    paragraphs: [
                        "Dans le catalogue de naaya, chaque aventure est écrite en collaboration avec des conteurs et musiciens originaires des régions explorées.",
                        "Cette authenticité garantit le respect des rythmes de parole et transmet une richesse sonore introuvable dans les productions standardisées.",
                    ],
                },
            ],
            conclusion: "Faire voyager les oreilles d'un enfant, c'est lui offrir le plus beau des passeports : celui de l'ouverture du cœur.",
        },
    },
    {
        id: 4,
        slug: "imagination-de-lenfant-bienfaits-ecoute-audio",
        title: "Comment l'écoute d'histoires stimule l'imagination de l'enfant",
        excerpt: "Privé d'images imposées, le cerveau de l'enfant devient le réalisateur de son propre film mental. Analyse des vertus cognitives de l'audio.",
        category: "Imagination & développement",
        categorySlug: "imagination-developpement",
        image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&q=80&w=1200",
        date: "28 octobre 2026",
        readTime: "5 min",
        featured: false,
        author: {
            name: "Swen RAVELONTSALAMA",
            role: "Pédagogie & éveil audio",
            avatar: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Charte%20graphique%2FSwen.webp?alt=media&token=fb5bee5c-4fbd-43d0-9e8e-5ef05af29385",
        },
        sources: [
            {
                title: "Audiobooks and Literacy : An evidence review on young people's reading and listening",
                organization: "National Literacy Trust (Royaume-Uni)",
                url: "https://literacytrust.org.uk/research-services/research-reports/audiobooks-and-literacy-2020/",
                year: "2020",
                description: "Démontre que l'écoute audio améliore significativement la compréhension de texte, le vocabulaire actif et la capacité d'empathie chez l'enfant.",
            },
        ],
        content: {
            intro: "Face à un écran, l'enfant assiste au spectacle. Face à une histoire sonore, il en devient le co-créateur. En l'absence d'images visuelles prémâchées, les zones cérébrales de l'imagerie mentale et du langage s'activent pour inventer les décors, les visages et les émotions.",
            sections: [
                {
                    title: "Le cerveau de l'enfant en écoute active",
                    paragraphs: [
                        "D'après les synthèses de recherche du [National Literacy Trust](https://literacytrust.org.uk/research-services/research-reports/audiobooks-and-literacy-2020/), les livres audio et les fictions sonores exercent un impact mesurable sur la littératie des jeunes enfants.",
                        "En entendant des mots prononcés avec leur intonation exacte, l'enfant intègre la prosodie (la musique du langage) bien avant de savoir lire. Son vocabulaire passif s'enrichit deux fois plus vite que par la simple conversation courante.",
                    ],
                },
                {
                    title: "Muscler l'attention soutenue contre la culture du zapping",
                    paragraphs: [
                        "Les formats courts sur écran fragmentent la concentration en sollicitant sans cesse l'attention réflexe. À l'inverse, suivre une intrigue audio de 12 à 15 minutes entraîne l'attention volontaire.",
                        "L'enfant apprend à attendre la résolution d'une intrigue, à mémoriser des indices et à relier les péripéties entre elles, une compétence clé pour sa scolarité future.",
                    ],
                },
                {
                    title: "Un espace de projection sans jugement",
                    paragraphs: [
                        "Parce qu'aucun personnage n'est figé sur un dessin, chaque enfant projette ses propres traits, ses propres peurs et ses propres joies sur les héros qu'il écoute.",
                        "Cette liberté visuelle totale désamorce les complexes et encourage l'enfant à créer ses propres jeux de rôle une fois l'écoute terminée.",
                    ],
                },
            ],
            conclusion: "L'imaginaire n'est pas un luxe, c'est l'armure émotionnelle et intellectuelle dont nos enfants ont besoin pour appréhender le monde.",
        },
    },
    {
        id: 5,
        slug: "coulisses-naaya-conteuse-ecologique-biosourcee",
        title: "Dans les coulisses de naaya : concevoir une conteuse audio biosourcée sans plastique ni bois",
        excerpt: "Pourquoi avons-nous refusé le plastique traditionnel et le bois pour créer naaya ? Immersion dans nos choix de matériaux éco-responsables et notre fabrication française.",
        category: "Coulisses naaya",
        categorySlug: "coulisses-naaya",
        image: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Blog%2FDans-coulisses-naaya.webp?alt=media&token=41463c61-f40a-4102-a68c-08ac6de327f4",
        date: "20 octobre 2026",
        readTime: "6 min",
        featured: false,
        author: {
            name: "Swen RAVELONTSALAMA",
            role: "Pédagogie & éveil audio",
            avatar: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Charte%20graphique%2FSwen.webp?alt=media&token=fb5bee5c-4fbd-43d0-9e8e-5ef05af29385",
        },
        sources: [
            {
                title: "Guide de l'éco-conception et analyse de cycle de vie des biens de consommation",
                organization: "ADEME (Agence de la transition écologique)",
                url: "https://agirpourlatransition.ademe.fr",
                year: "2023",
                description: "Recommande la démontabilité complète, l'absence de colles irréversibles et l'emploi de polymères d'origine végétale.",
            },
        ],
        content: {
            intro: "Fabriquer un objet électronique destiné aux enfants soulève une responsabilité environnementale majeure. Chaque année en Europe, des millions de jouets en plastique non recyclable finissent dans des décharges après quelques mois d'usage. Chez naaya, nous avons refusé ce modèle jetable dès le premier croquis.",
            sections: [
                {
                    title: "Le refus du plastique issu des énergies fossiles",
                    paragraphs: [
                        "La quasi-totalité des jouets électroniques du marché sont injectés en plastique ABS ou polycarbonate dérivés du pétrole brut. Produits à l'autre bout du monde, ils parcourent des milliers de kilomètres avant d'arriver dans la chambre de vos enfants.",
                        "En suivant les principes d'éco-conception définis par [l'ADEME](https://agirpourlatransition.ademe.fr), nous avons banni tout plastique vierge issu de la pétrochimie au profit de matières biosourcées renouvelables d'origine végétale.",
                    ],
                },
                {
                    title: "Pourquoi nous avons aussi écarté le bois traditionnel",
                    paragraphs: [
                        "Beaucoup de marques valorisent le bois comme matériau écologique par excellence. Cependant, pour une boîte à histoires destinée à être transportée partout par des petites mains de 3 à 8 ans, le bois pose deux problèmes concrets :",
                        "1. Le poids et la fragilité aux chocs : un boîtier en bois massif est lourd et peut fendre ou ébrécher lors des chutes répétées sur le carrelage.",
                        "2. La présence cachée de colles et de vernis : de nombreux jouets en bois aggloméré contiennent des résines émettrices de formaldéhyde et de COV (composés organiques volatils) peu recommandés dans l'air d'une chambre d'enfant.",
                    ],
                },
                {
                    title: "L'innovation biosourcée et la réparabilité totale",
                    paragraphs: [
                        "La coque de naaya est réalisée dans un matériau biosourcé résistant, léger et agréable au toucher. Elle amortit les chocs du quotidien sans se dégrader.",
                        "Surtout, l'architecture mécanique de la boîte est 100% démontable : aucune pièce n'est collée de manière définitive. Si un haut-parleur ou un bouton s'use avec le temps, il peut être remplacé en quelques minutes avec un tournevis standard.",
                    ],
                },
                {
                    title: "Un assemblage solidaire en France avec des ESAT",
                    paragraphs: [
                        "Le respect de l'humain est indissociable de notre démarche écologique. L'assemblage final et le contrôle qualité de nos conteuses sont confiés à des travailleurs en situation de handicap au sein d'Établissements et Services d'Aide par le Travail (ESAT) partenaires en France.",
                        "Chaque boîte naaya soutient ainsi directement l'emploi local et l'inclusion solidaire.",
                    ],
                },
            ],
            conclusion: "Prendre soin de l'esprit des enfants avec de belles histoires, c'est aussi leur prouver que les adultes fabriquent des objets respectueux de leur avenir.",
        },
    },
];

// Helper pour retrouver un article par son slug
export function getBlogPostBySlug(slug: string): BlogPost | undefined {
    return BLOG_POSTS.find((post) => post.slug === slug);
}

// Helper pour récupérer tous les slugs d'articles
export function getAllBlogPostSlugs(): string[] {
    return BLOG_POSTS.map((post) => post.slug);
}
