export interface Story {
    id: string;
    slug: string;
    title: string;
    category: 'Aventure' | 'Épique' | 'Féerique' | 'Nature' | 'Sommeil' | 'Apprentissage';
    duration: string;
    image: string;
    price: string;
}

export const stories: Story[] = [
    {
        id: '1',
        slug: 'le-chevalier-de-naaya',
        title: "Le Chevalier de naaya",
        category: 'Épique',
        duration: "12 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBKS7tL4Ua6L9DyBkflWkRu2FCXDXYPrCmXdvJkC6aUH2Rv7-HjRAnCFQ5TrzJuJ0wiiEimXhLmwEjIw1nP56wdJTVM7m-MGnyoPD9w-nGMfR4s63DVapsd4HZFDjBawWAmGTBO_3KorAxnVg56DrsR4FwbQ_1AGpCfo_6di7HXWhx5l6MAhwVeUlrjWLgdMqZOQMJ_X1vulp28WBSZxokQNzispQ9XxuFln3GYmlMjoQ-6auzl6jPkslGWmqML0RP7LtZIgRKZAGs7",
        price: "4,90€"
    },
    {
        id: '2',
        slug: 'la-foret-des-songes',
        title: "La Forêt des Songes",
        category: 'Féerique',
        duration: "10 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCnqoYvMo2fWEFeJuA9KIyAIx5CUY0o1jgSTS3CLvr5I-ZNRUugkwhrtneJoczKKmQ7BdeSoeu4PAgNVzHjC95lSbt9ioYzuajjA-tyh2I7MNloYaSTC8rotGBf8jWVYWzPRuWoiMSy1GybQyhwfWYeJIHWQtj8mHbKdEHrbCYPOeMuNrP0yTVfMk3yRUkgSq6GBvZYsxKvvZtjyApRBQ9iL7wncqEeLw52dagEECM7m0IzQl6ZQuB87etHPxUonxjY8UkK5enHTfwP",
        price: "4,90€"
    },
    {
        id: '3',
        slug: 'l-ecureuil-voyageur',
        title: "L'Écureuil Voyageur",
        category: 'Nature',
        duration: "8 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBaLnzPB_fT09iQe7w1q7SUDULF0SMCU2Jc_8xjOo5V13-njHen_40g6g6dLbj15lJVv0HBIW1Zdhva38sYJ42vG1pceSu5k0zjeOFMeR9a34SeRMtiRid7wlHLM--2Wz2Jq3W_X6a3S9fjE185Wm9aHj2K5mchPGLGHV0FtwlJubeQSd2ZlIAs-EifzYr6lxXLcKzhUIECDhd8Gwzw_kGo3W6Wv2zgOtSdCcJpsg2EvW9iCqNOrvRp-Z3SpBt-rWns_HR8q3_RS_Go",
        price: "4,90€"
    },
    {
        id: '4',
        slug: 'voyage-intergalactique',
        title: "Voyage Intergalactique",
        category: 'Sommeil',
        duration: "15 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBvnY0oIcrQb-Nu_tKDAv_ZuA070w4BROnxoCsTioG9k1CjUCvPTqiaBLl7flT5FgRG7bo9-0RxflC7edwBV43DW_ESk5bW6MqDrVUD4TsKQiJ6vWNzG8F-9vj2oJMkQ3Sahq_Dmuxg2zXY-ovmXPcOKRkmtl8Ddy4LlcbFn43KQ1VtNxJWiXQpWE_bP0lkS9sQdZtpLz1IZDo9Me1Xe8vBb2NbomoUXosaqZsw80WPh63CgwgZZpGRxNxp8hNfE371gH7lNy-3TRLo",
        price: "4,90€"
    },
    {
        id: '5',
        slug: 'le-secret-des-dunes',
        title: "Le Secret des Dunes",
        category: 'Aventure',
        duration: "14 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCnqoYvMo2fWEFeJuA9KIyAIx5CUY0o1jgSTS3CLvr5I-ZNRUugkwhrtneJoczKKmQ7BdeSoeu4PAgNVzHjC95lSbt9ioYzuajjA-tyh2I7MNloYaSTC8rotGBf8jWVYWzPRuWoiMSy1GybQyhwfWYeJIHWQtj8mHbKdEHrbCYPOeMuNrP0yTVfMk3yRUkgSq6GBvZYsxKvvZtjyApRBQ9iL7wncqEeLw52dagEECM7m0IzQl6ZQuB87etHPxUonxjY8UkK5enHTfwP",
        price: "4,90€"
    },
    {
        id: '6',
        slug: 'l-oiseau-de-cristal',
        title: "L’Oiseau de Cristal",
        category: 'Féerique',
        duration: "9 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBaLnzPB_fT09iQe7w1q7SUDULF0SMCU2Jc_8xjOo5V13-njHen_40g6g6dLbj15lJVv0HBIW1Zdhva38sYJ42vG1pceSu5k0zjeOFMeR9a34SeRMtiRid7wlHLM--2Wz2Jq3W_X6a3S9fjE185Wm9aHj2K5mchPGLGHV0FtwlJubeQSd2ZlIAs-EifzYr6lxXLcKzhUIECDhd8Gwzw_kGo3W6Wv2zgOtSdCcJpsg2EvW9iCqNOrvRp-Z3SpBt-rWns_HR8q3_RS_Go",
        price: "4,90€"
    },
    {
        id: '7',
        slug: 'la-cite-des-nuages',
        title: "La Cité des Nuages",
        category: 'Épique',
        duration: "11 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBvnY0oIcrQb-Nu_tKDAv_ZuA070w4BROnxoCsTioG9k1CjUCvPTqiaBLl7flT5FgRG7bo9-0RxflC7edwBV43DW_ESk5bW6MqDrVUD4TsKQiJ6vWNzG8F-9vj2oJMkQ3Sahq_Dmuxg2zXY-ovmXPcOKRkmtl8Ddy4LlcbFn43KQ1VtNxJWiXQpWE_bP0lkS9sQdZtpLz1IZDo9Me1Xe8vBb2NbomoUXosaqZsw80WPh63CgwgZZpGRxNxp8hNfE371gH7lNy-3TRLo",
        price: "4,90€"
    },
    {
        id: '8',
        slug: 'le-petit-robot',
        title: "Le Petit Robot",
        category: 'Apprentissage',
        duration: "7 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBKS7tL4Ua6L9DyBkflWkRu2FCXDXYPrCmXdvJkC6aUH2Rv7-HjRAnCFQ5TrzJuJ0wiiEimXhLmwEjIw1nP56wdJTVM7m-MGnyoPD9w-nGMfR4s63DVapsd4HZFDjBawWAmGTBO_3KorAxnVg56DrsR4FwbQ_1AGpCfo_6di7HXWhx5l6MAhwVeUlrjWLgdMqZOQMJ_X1vulp28WBSZxokQNzispQ9XxuFln3GYmlMjoQ-6auzl6jPkslGWmqML0RP7LtZIgRKZAGs7",
        price: "4,90€"
    },
    {
        id: '9',
        slug: 'le-gardien-du-phare',
        title: "Le Gardien du Phare",
        category: 'Nature',
        duration: "13 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD3tObZkgNPv3SqsIBOfIljELqeQRcf5574Og6ZCRoMXf0Jgm1F0lyMbrLsK9I_N3j-XICAd1FdIm3zjAL4ySiWgKOP5iYwXiEfwWj4H6pEHVrV7_JoeMAJkIZaZ49UUcoxWv6f3m0M3VbyLJXQrH_U8Yue0Rl6zTPqGhjBa39-NxC8sDQO7P94rQORRnjT3GfINcEq1bo7togcdq7tMF1WhUdnB90KTXql45YTS8fYqBmddenajUZpCYZ5JhmlHIn-CTGO_IpTeE7n",
        price: "4,90€"
    },
    {
        id: '10',
        slug: 'le-mystere-de-l-espace',
        title: "Le Mystère de l'Espace",
        category: 'Sommeil',
        duration: "16 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBvnY0oIcrQb-Nu_tKDAv_ZuA070w4BROnxoCsTioG9k1CjUCvPTqiaBLl7flT5FgRG7bo9-0RxflC7edwBV43DW_ESk5bW6MqDrVUD4TsKQiJ6vWNzG8F-9vj2oJMkQ3Sahq_Dmuxg2zXY-ovmXPcOKRkmtl8Ddy4LlcbFn43KQ1VtNxJWiXQpWE_bP0lkS9sQdZtpLz1IZDo9Me1Xe8vBb2NbomoUXosaqZsw80WPh63CgwgZZpGRxNxp8hNfE371gH7lNy-3TRLo",
        price: "4,90€"
    },
    {
        id: '11',
        slug: 'la-licorne-d-argent',
        title: "La Licorne d'Argent",
        category: 'Féerique',
        duration: "10 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCnqoYvMo2fWEFeJuA9KIyAIx5CUY0o1jgSTS3CLvr5I-ZNRUugkwhrtneJoczKKmQ7BdeSoeu4PAgNVzHjC95lSbt9ioYzuajjA-tyh2I7MNloYaSTC8rotGBf8jWVYWzPRuWoiMSy1GybQyhwfWYeJIHWQtj8mHbKdEHrbCYPOeMuNrP0yTVfMk3yRUkgSq6GBvZYsxKvvZtjyApRBQ9iL7wncqEeLw52dagEECM7m0IzQl6ZQuB87etHPxUonxjY8UkK5enHTfwP",
        price: "4,90€"
    },
    {
        id: '12',
        slug: 'l-eveil-de-la-foret',
        title: "L'Éveil de la Forêt",
        category: 'Nature',
        duration: "8 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBaLnzPB_fT09iQe7w1q7SUDULF0SMCU2Jc_8xjOo5V13-njHen_40g6g6dLbj15lJVv0HBIW1Zdhva38sYJ42vG1pceSu5k0zjeOFMeR9a34SeRMtiRid7wlHLM--2Wz2Jq3W_X6a3S9fjE185Wm9aHj2K5mchPGLGHV0FtwlJubeQSd2ZlIAs-EifzYr6lxXLcKzhUIECDhd8Gwzw_kGo3W6Wv2zgOtSdCcJpsg2EvW9iCqNOrvRp-Z3SpBt-rWns_HR8q3_RS_Go",
        price: "4,90€"
    },
    {
        id: '13',
        slug: 'le-tresor-oublie',
        title: "Le Trésor Oublié",
        category: 'Aventure',
        duration: "15 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBKS7tL4Ua6L9DyBkflWkRu2FCXDXYPrCmXdvJkC6aUH2Rv7-HjRAnCFQ5TrzJuJ0wiiEimXhLmwEjIw1nP56wdJTVM7m-MGnyoPD9w-nGMfR4s63DVapsd4HZFDjBawWAmGTBO_3KorAxnVg56DrsR4FwbQ_1AGpCfo_6di7HXWhx5l6MAhwVeUlrjWLgdMqZOQMJ_X1vulp28WBSZxokQNzispQ9XxuFln3GYmlMjoQ-6auzl6jPkslGWmqML0RP7LtZIgRKZAGs7",
        price: "4,90€"
    },
    {
        id: '14',
        slug: 'l-epee-du-destin',
        title: "L’Épée du Destin",
        category: 'Épique',
        duration: "12 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBvnY0oIcrQb-Nu_tKDAv_ZuA070w4BROnxoCsTioG9k1CjUCvPTqiaBLl7flT5FgRG7bo9-0RxflC7edwBV43DW_ESk5bW6MqDrVUD4TsKQiJ6vWNzG8F-9vj2oJMkQ3Sahq_Dmuxg2zXY-ovmXPcOKRkmtl8Ddy4LlcbFn43KQ1VtNxJWiXQpWE_bP0lkS9sQdZtpLz1IZDo9Me1Xe8vBb2NbomoUXosaqZsw80WPh63CgwgZZpGRxNxp8hNfE371gH7lNy-3TRLo",
        price: "4,90€"
    },
    {
        id: '15',
        slug: 'les-chiffres-rigolos',
        title: "Les Chiffres Rigolos",
        category: 'Apprentissage',
        duration: "6 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD3tObZkgNPv3SqsIBOfIljELqeQRcf5574Og6ZCRoMXf0Jgm1F0lyMbrLsK9I_N3j-XICAd1FdIm3zjAL4ySiWgKOP5iYwXiEfwWj4H6pEHVrV7_JoeMAJkIZaZ49UUcoxWv6f3m0M3VbyLJXQrH_U8Yue0Rl6zTPqGhjBa39-NxC8sDQO7P94rQORRnjT3GfINcEq1bo7togcdq7tMF1WhUdnB90KTXql45YTS8fYqBmddenajUZpCYZ5JhmlHIn-CTGO_IpTeE7n",
        price: "4,90€"
    },
    {
        id: '16',
        slug: 'douce-nuit-fleurie',
        title: "Douce Nuit Fleurie",
        category: 'Sommeil',
        duration: "20 min",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCnqoYvMo2fWEFeJuA9KIyAIx5CUY0o1jgSTS3CLvr5I-ZNRUugkwhrtneJoczKKmQ7BdeSoeu4PAgNVzHjC95lSbt9ioYzuajjA-tyh2I7MNloYaSTC8rotGBf8jWVYWzPRuWoiMSy1GybQyhwfWYeJIHWQtj8mHbKdEHrbCYPOeMuNrP0yTVfMk3yRUkgSq6GBvZYsxKvvZtjyApRBQ9iL7wncqEeLw52dagEECM7m0IzQl6ZQuB87etHPxUonxjY8UkK5enHTfwP",
        price: "4,90€"
    }
];
