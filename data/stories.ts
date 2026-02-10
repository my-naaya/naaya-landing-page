export interface Story {
    id: string;
    slug: string;
    title: string;
    description: string;
    country: string; // Code pays ISO (FR, SN, MA, etc.)
    countryName: string; // Nom complet du pays
    countryFlag: string; // Emoji drapeau
    ageRange: '2-4' | '5-6' | '7-8';
    duration: number; // en minutes
    price: number;
    coverImage: string;
    audioPreviewUrl: string; // URL de l'extrait audio (mock pour l'instant)
    isPopular?: boolean;
    isNew?: boolean;
    isRecommended?: boolean;
}

export const stories: Story[] = [
    // France
    {
        id: 's1',
        slug: 'le-petit-chaperon-rouge',
        title: 'Le Petit Chaperon Rouge',
        description: 'Un conte classique français revisité avec une narration douce et captivante.',
        country: 'FR',
        countryName: 'France',
        countryFlag: '🇫🇷',
        ageRange: '2-4',
        duration: 8,
        price: 3.90,
        coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#',
        isPopular: true
    },
    {
        id: 's2',
        slug: 'la-belle-au-bois-dormant',
        title: 'La Belle au Bois Dormant',
        description: 'L\'histoire enchantée d\'une princesse endormie par un sortilège.',
        country: 'FR',
        countryName: 'France',
        countryFlag: '🇫🇷',
        ageRange: '5-6',
        duration: 12,
        price: 4.90,
        coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#'
    },

    // Sénégal
    {
        id: 's3',
        slug: 'leuk-le-lievre',
        title: 'Leuk le Lièvre',
        description: 'Les aventures malicieuses de Leuk, le lièvre rusé de la savane sénégalaise.',
        country: 'SN',
        countryName: 'Sénégal',
        countryFlag: '🇸🇳',
        ageRange: '5-6',
        duration: 15,
        price: 4.90,
        coverImage: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#',
        isPopular: true,
        isRecommended: true
    },
    {
        id: 's4',
        slug: 'la-legende-de-soundiata',
        title: 'La Légende de Soundiata',
        description: 'L\'épopée du roi-lion, fondateur de l\'empire du Mali.',
        country: 'SN',
        countryName: 'Sénégal',
        countryFlag: '🇸🇳',
        ageRange: '7-8',
        duration: 18,
        price: 5.90,
        coverImage: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#'
    },

    // Maroc
    {
        id: 's5',
        slug: 'ali-baba-et-les-40-voleurs',
        title: 'Ali Baba et les 40 Voleurs',
        description: 'Le célèbre conte des Mille et Une Nuits avec ses formules magiques.',
        country: 'MA',
        countryName: 'Maroc',
        countryFlag: '🇲🇦',
        ageRange: '5-6',
        duration: 14,
        price: 4.90,
        coverImage: 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#',
        isNew: true
    },
    {
        id: 's6',
        slug: 'le-tapis-volant',
        title: 'Le Tapis Volant',
        description: 'Une aventure magique à travers le ciel de Marrakech.',
        country: 'MA',
        countryName: 'Maroc',
        countryFlag: '🇲🇦',
        ageRange: '2-4',
        duration: 10,
        price: 3.90,
        coverImage: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#'
    },

    // Inde
    {
        id: 's7',
        slug: 'le-livre-de-la-jungle',
        title: 'Le Livre de la Jungle',
        description: 'Les aventures de Mowgli, l\'enfant élevé par les loups.',
        country: 'IN',
        countryName: 'Inde',
        countryFlag: '🇮🇳',
        ageRange: '7-8',
        duration: 20,
        price: 5.90,
        coverImage: 'https://images.unsplash.com/photo-1564760055775-d63b17a55c44?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#',
        isPopular: true
    },
    {
        id: 's8',
        slug: 'le-singe-et-le-crocodile',
        title: 'Le Singe et le Crocodile',
        description: 'Une fable indienne sur l\'amitié et la ruse.',
        country: 'IN',
        countryName: 'Inde',
        countryFlag: '🇮🇳',
        ageRange: '2-4',
        duration: 7,
        price: 3.90,
        coverImage: 'https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#'
    },

    // Japon
    {
        id: 's9',
        slug: 'momotaro-lenfant-peche',
        title: 'Momotarō, l\'Enfant Pêche',
        description: 'Le héros japonais né d\'une pêche géante part combattre les démons.',
        country: 'JP',
        countryName: 'Japon',
        countryFlag: '🇯🇵',
        ageRange: '5-6',
        duration: 13,
        price: 4.90,
        coverImage: 'https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#',
        isNew: true,
        isRecommended: true
    },
    {
        id: 's10',
        slug: 'le-crane-reconnaissant',
        title: 'Le Crâne Reconnaissant',
        description: 'Un conte japonais sur la gratitude et la gentillesse.',
        country: 'JP',
        countryName: 'Japon',
        countryFlag: '🇯🇵',
        ageRange: '7-8',
        duration: 16,
        price: 5.90,
        coverImage: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#'
    },

    // Brésil
    {
        id: 's11',
        slug: 'la-legende-de-la-foret-amazonienne',
        title: 'La Légende de la Forêt Amazonienne',
        description: 'Les esprits de la forêt et leurs secrets mystérieux.',
        country: 'BR',
        countryName: 'Brésil',
        countryFlag: '🇧🇷',
        ageRange: '5-6',
        duration: 14,
        price: 4.90,
        coverImage: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#'
    },
    {
        id: 's12',
        slug: 'le-dauphin-rose',
        title: 'Le Dauphin Rose de l\'Amazone',
        description: 'Un conte brésilien sur un dauphin magique qui se transforme en humain.',
        country: 'BR',
        countryName: 'Brésil',
        countryFlag: '🇧🇷',
        ageRange: '2-4',
        duration: 9,
        price: 3.90,
        coverImage: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#',
        isNew: true
    },

    // Égypte
    {
        id: 's13',
        slug: 'les-mysteres-des-pyramides',
        title: 'Les Mystères des Pyramides',
        description: 'Une aventure dans l\'Égypte ancienne à la découverte des pharaons.',
        country: 'EG',
        countryName: 'Égypte',
        countryFlag: '🇪🇬',
        ageRange: '7-8',
        duration: 17,
        price: 5.90,
        coverImage: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#',
        isPopular: true
    },

    // Chine
    {
        id: 's14',
        slug: 'le-dragon-de-jade',
        title: 'Le Dragon de Jade',
        description: 'Un conte chinois sur un dragon bienveillant qui protège un village.',
        country: 'CN',
        countryName: 'Chine',
        countryFlag: '🇨🇳',
        ageRange: '5-6',
        duration: 12,
        price: 4.90,
        coverImage: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#'
    },

    // Mexique
    {
        id: 's15',
        slug: 'la-legende-du-colibri',
        title: 'La Légende du Colibri',
        description: 'Un conte mexicain sur le plus petit oiseau au plus grand courage.',
        country: 'MX',
        countryName: 'Mexique',
        countryFlag: '🇲🇽',
        ageRange: '2-4',
        duration: 8,
        price: 3.90,
        coverImage: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&q=80&w=800',
        audioPreviewUrl: '#',
        isRecommended: true
    }
];

// Helper pour obtenir la liste unique des pays
export const getUniqueCountries = (): Array<{ code: string; name: string; flag: string }> => {
    const countriesMap = new Map<string, { code: string; name: string; flag: string }>();

    stories.forEach(story => {
        if (!countriesMap.has(story.country)) {
            countriesMap.set(story.country, {
                code: story.country,
                name: story.countryName,
                flag: story.countryFlag
            });
        }
    });

    return Array.from(countriesMap.values()).sort((a, b) => a.name.localeCompare(b.name));
};
