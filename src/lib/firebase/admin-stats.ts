import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, getDocs, addDoc, Timestamp } from 'firebase/firestore';

export interface DashboardStats {
  loading: boolean;
  totalRevenue: number;
  revenueByProduct: { box: number; audio: number };
  volumeByProduct: { box: number; audio: number };
  averageCart: number;
  audioConversionRate: number;
  salesDistribution: { theme: string; box: number; audio: number }[];
}

export const seedMockDataIfEmpty = async () => {
    try {
        const ordersRef = collection(db, 'orders');
        const ordersSnap = await getDocs(query(ordersRef));
        
        if (!ordersSnap.empty) {
            return; // Données déjà existantes
        }

        console.log('Seeding mock data for orders & audio_generations...');
        
        // --- 1. Seed 10 Orders ---
        const themes = ['Espace', 'Océan', 'Forêt', 'Dinosaures'];
        
        // Simuler différentes commandes :
        // 5 commandes avec 1 box
        // 3 commandes avec 1 audio
        // 2 commandes avec 1 box et 1 audio
        for (let i = 0; i < 5; i++) {
            await addDoc(ordersRef, {
                amount: 49,
                createdAt: Timestamp.now(),
                items: [{ type: 'box', theme: themes[i % themes.length], price: 49, quantity: 1 }]
            });
        }
        for (let i = 0; i < 3; i++) {
            await addDoc(ordersRef, {
                amount: 9,
                createdAt: Timestamp.now(),
                items: [{ type: 'audio', theme: themes[(i + 1) % themes.length], price: 9, quantity: 1 }]
            });
        }
        for (let i = 0; i < 2; i++) {
            await addDoc(ordersRef, {
                amount: 58,
                createdAt: Timestamp.now(),
                items: [
                    { type: 'box', theme: themes[(i + 2) % themes.length], price: 49, quantity: 1 },
                    { type: 'audio', theme: themes[(i + 3) % themes.length], price: 9, quantity: 1 }
                ]
            });
        }

        // --- 2. Seed Audio Generations (pour taux de conversion) ---
        const audioGenRef = collection(db, 'audio_generations');
        // Générer 20 générations (donc conversion des audios : 5 achetés pour 20 générés = 25%)
        for (let i = 0; i < 20; i++) {
            await addDoc(audioGenRef, {
                createdAt: Timestamp.now(),
                theme: themes[i % themes.length],
                convertedToSale: i < 5 // Simule que 5 ont résulté en vente
            });
        }

        console.log('Mock Data Seeding Complete!');
    } catch (e) {
        console.error("Erreur durant le seeding :", e);
    }
};

export const useDashboardStats = (): DashboardStats => {
  const [stats, setStats] = useState<DashboardStats>({
      loading: true,
      totalRevenue: 0,
      revenueByProduct: { box: 0, audio: 0 },
      volumeByProduct: { box: 0, audio: 0 },
      averageCart: 0,
      audioConversionRate: 0,
      salesDistribution: []
  });

  useEffect(() => {
    // Check and seed first (non-blocking)
    seedMockDataIfEmpty();

    const ordersCol = collection(db, 'orders');
    const audioGenCol = collection(db, 'audio_generations');

    let audioGenCount = 0;
    
    // Subscribe to Audio Generations for conversion rate
    const unsubAudio = onSnapshot(query(audioGenCol), (snapshot) => {
        audioGenCount = snapshot.size;
        // On ne met pas à jour le state ici directement pour éviter trop de re-renders, 
        // on s'appuie sur le snapshot orders qui arrive juste après.
    });

    const unsubOrders = onSnapshot(query(ordersCol), (snapshot) => {
        let totalRevenue = 0;
        let cBox = 0;
        let cAudio = 0;
        let vBox = 0;
        let vAudio = 0;

        // Distrib = theme -> { box: number, audio: number }
        const themeMap: Record<string, { box: number, audio: number }> = {};

        snapshot.forEach(doc => {
            const data = doc.data();
            const items = data.items || [];
            
            totalRevenue += (data.amount || 0);

            items.forEach((item: any) => {
                const qty = item.quantity || 1;
                const priceMatch = (item.price || 0) * qty;

                if (item.type === 'box') {
                    cBox += priceMatch;
                    vBox += qty;
                } else if (item.type === 'audio') {
                    cAudio += priceMatch;
                    vAudio += qty;
                }

                if (item.theme) {
                    if (!themeMap[item.theme]) {
                        themeMap[item.theme] = { box: 0, audio: 0 };
                    }
                    if (item.type === 'box') themeMap[item.theme].box += qty;
                    if (item.type === 'audio') themeMap[item.theme].audio += qty;
                }
            });
        });

        // Conversion Rate: Ventes Audios / Générations Audios Totales
        // vAudio est le volume d'audios achetés
        let conversionRate = 0;
        if (audioGenCount > 0) {
            conversionRate = (vAudio / audioGenCount) * 100;
        } else if (vAudio > 0) {
            conversionRate = 100;
        }

        const avgCart = snapshot.size > 0 ? totalRevenue / snapshot.size : 0;

        // Préparer format Recharts
        const distribArray = Object.keys(themeMap).map(theme => ({
            theme,
            box: themeMap[theme].box,
            audio: themeMap[theme].audio
        }));

        setStats({
            loading: false,
            totalRevenue,
            revenueByProduct: { box: cBox, audio: cAudio },
            volumeByProduct: { box: vBox, audio: vAudio },
            averageCart: avgCart,
            audioConversionRate: conversionRate,
            salesDistribution: distribArray
        });
    });

    return () => {
        unsubAudio();
        unsubOrders();
    };
  }, []);

  return stats;
};
