import { NextResponse } from "next/server";
import { getAdminFirestore, verifyAdminRequest } from "@/lib/firebase-admin";

function detectTheme(title: string): string {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes("espace") || lowerTitle.includes("étoile") || lowerTitle.includes("univers")) return "Espace";
    if (lowerTitle.includes("océan") || lowerTitle.includes("mer") || lowerTitle.includes("eau") || lowerTitle.includes("secrets")) return "Océan";
    if (lowerTitle.includes("forêt") || lowerTitle.includes("nature") || lowerTitle.includes("animaux")) return "Forêt";
    if (lowerTitle.includes("dinosaure") || lowerTitle.includes("dino")) return "Dinosaures";
    return "Général";
}

export async function POST(request: Request) {
    try {
        // 1. Validation de l'accès administrateur
        await verifyAdminRequest(request);

        const db = getAdminFirestore();

        // 2. Récupérer toutes les commandes payées et les générations d'audio
        const [ordersSnap, audioGenSnap] = await Promise.all([
            db.collection("orders").where("status", "==", "paid").get(),
            db.collection("audio_generations").get()
        ]);

        const audioGenCount = audioGenSnap.size;
        const totalOrders = ordersSnap.size;

        let totalRevenue = 0;
        let cBox = 0;
        let cAudio = 0;
        let vBox = 0;
        let vAudio = 0;

        const themeMap: Record<string, { box: number, audio: number }> = {
            "Espace": { box: 0, audio: 0 },
            "Océan": { box: 0, audio: 0 },
            "Forêt": { box: 0, audio: 0 },
            "Dinosaures": { box: 0, audio: 0 },
            "Général": { box: 0, audio: 0 }
        };

        // 3. Récupérer en parallèle les articles (orderItems) de toutes les commandes payées
        const itemsPromises = ordersSnap.docs.map(doc => doc.ref.collection("orderItems").get());
        const itemsSnaps = await Promise.all(itemsPromises);

        // 4. Parcourir les commandes et calculer les stats
        ordersSnap.docs.forEach((doc, index) => {
            const orderData = doc.data();
            // Le montant total de la commande est stocké en centimes dans amountTotal (v4) ou en euros dans amount (v3)
            const orderAmountCents = orderData.amountTotal !== undefined ? orderData.amountTotal : (orderData.amount ? orderData.amount * 100 : 0);
            totalRevenue += orderAmountCents / 100; // CA en euros

            const itemsSnap = itemsSnaps[index];
            
            // Si on a des articles dans la sous-collection (v4)
            if (itemsSnap && !itemsSnap.empty) {
                itemsSnap.docs.forEach(itemDoc => {
                    const itemData = itemDoc.data();
                    const qty = itemData.quantity || 1;
                    const priceCents = itemData.price || 0;
                    const priceEuros = priceCents / 100;

                    if (itemData.type === 'box') {
                        cBox += priceEuros * qty;
                        vBox += qty;
                    } else if (itemData.type === 'audio' || itemData.type === 'card') {
                        cAudio += priceEuros * qty;
                        vAudio += qty;
                    }

                    const theme = itemData.theme || detectTheme(itemData.title || "");
                    if (!themeMap[theme]) {
                        themeMap[theme] = { box: 0, audio: 0 };
                    }
                    if (itemData.type === 'box') {
                        themeMap[theme].box += qty;
                    } else if (itemData.type === 'audio' || itemData.type === 'card') {
                        themeMap[theme].audio += qty;
                    }
                });
            } else if (orderData.items && Array.isArray(orderData.items)) {
                // Compatibilité avec les anciennes données de test plates (v3)
                orderData.items.forEach((item: any) => {
                    const qty = item.quantity || 1;
                    const priceEuros = item.price || 0;

                    if (item.type === 'box') {
                        cBox += priceEuros * qty;
                        vBox += qty;
                    } else if (item.type === 'audio' || item.type === 'card') {
                        cAudio += priceEuros * qty;
                        vAudio += qty;
                    }

                    const theme = item.theme || detectTheme(item.title || "");
                    if (!themeMap[theme]) {
                        themeMap[theme] = { box: 0, audio: 0 };
                    }
                    if (item.type === 'box') {
                        themeMap[theme].box += qty;
                    } else if (item.type === 'audio' || item.type === 'card') {
                        themeMap[theme].audio += qty;
                    }
                });
            }
        });

        // 5. Calculer le taux de conversion des audios
        let conversionRate = 0;
        if (audioGenCount > 0) {
            conversionRate = (vAudio / audioGenCount) * 100;
        } else if (vAudio > 0) {
            conversionRate = 100;
        }

        const averageCart = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        // Préparer le format attendu par Recharts
        const salesDistribution = Object.keys(themeMap).map(theme => ({
            theme,
            box: themeMap[theme].box,
            audio: themeMap[theme].audio
        }));

        return NextResponse.json({
            totalRevenue: Math.round(totalRevenue * 100) / 100,
            revenueByProduct: {
                box: Math.round(cBox * 100) / 100,
                audio: Math.round(cAudio * 100) / 100
            },
            volumeByProduct: { box: vBox, audio: vAudio },
            averageCart: Math.round(averageCart * 100) / 100,
            audioConversionRate: Math.round(conversionRate * 10) / 10,
            salesDistribution
        });
    } catch (error: any) {
        console.error("Error calculating admin stats:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
