import { UserAccount } from '../types/user';
import { stories } from './stories';
import { products } from './products';

// Données fictives pour simuler un compte client actif

export const MOCK_USER: UserAccount = {
    profile: {
        id: 'usr_123456',
        email: 'sophie.m@example.com',
        firstName: 'Sophie',
        lastName: 'Martin',
        phone: '+33 6 12 34 56 78',
        avatarUrl: 'https://api.dicebear.com/7.x/open-peeps/svg?seed=Sophie',
        createdAt: '2025-11-15T10:30:00Z',
        addresses: [
            {
                id: 'addr_1',
                type: 'shipping',
                name: 'Maison',
                street: '12 Rue des Lilas',
                city: 'Lyon',
                postalCode: '69003',
                country: 'France',
                isDefault: true
            }
        ]
    },
    orders: [
        {
            id: 'ORD-2025-0012',
            date: '2025-12-01T14:23:00Z',
            status: 'delivered',
            total: 79.00,
            currency: 'EUR',
            items: [
                {
                    productId: products[0]?.id || '1',
                    productName: products[0]?.name || 'Boîte à Histoires Naaya',
                    quantity: 1,
                    price: 79.00,
                    image: products[0]?.images[0] || ''
                }
            ],
            invoiceUrl: '#'
        }
    ],
    savedItems: [
        // Une histoire "mise de côté"
        {
            id: 'saved_1',
            type: 'story',
            dateAdded: '2026-01-10T09:15:00Z',
            referenceId: stories[0]?.id || 'story_1',
            data: stories[0] as any
        },
        // Un produit wishlist
        {
            id: 'saved_2',
            type: 'product',
            dateAdded: '2026-01-15T18:30:00Z',
            referenceId: products[1]?.id || '2',
            data: products[1] as any
        }
    ],
    history: [
        {
            id: 'evt_1',
            type: 'login',
            date: '2026-02-02T08:00:00Z',
            description: 'Connexion au compte',
            details: 'Depuis Lyon, FR (Chrome)',
            icon: '🔑'
        },
        {
            id: 'evt_2',
            type: 'listen',
            date: '2026-02-01T20:15:00Z',
            description: 'Écoute de "Le Petit Éléphant"',
            details: 'Durée : 4 min 20s',
            icon: '🎧'
        },
        {
            id: 'evt_3',
            type: 'purchase',
            date: '2025-12-01T14:23:00Z',
            description: 'Commande #ORD-2025-0012 confirmée',
            icon: '🛍️'
        },
        {
            id: 'evt_4',
            type: 'account_update',
            date: '2025-11-15T10:35:00Z',
            description: 'Ajout adresse de livraison',
            icon: '📝'
        }
    ]
};
