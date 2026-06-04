import { NextResponse } from "next/server";
import { getAdminFirestore, verifyAdminRequest } from "@/lib/firebase-admin";

export async function POST(request: Request) {
    try {
        // Sécurisation : validation de la session et des droits administrateur
        await verifyAdminRequest(request);

        const db = getAdminFirestore();
        
        // Récupère les parents depuis la collection v4 "parents"
        const snapshot = await db.collection("parents").get();
        
        const customers = await Promise.all(snapshot.docs.map(async (doc) => {
            const parentData = doc.data();
            const parentId = doc.id;
            
            // ⚡ OPTIMISATION SCALABILITÉ : 
            // Ce calcul dynamique effectue une requête Firestore supplémentaire pour chaque parent.
            // C'est parfait pour le lancement et les volumes modérés.
            // Si le volume de clients dépasse les 1 000 commandes/parents, il est fortement recommandé
            // de stocker directement un compteur (ex: orderCount et totalSpent) dans le profil parent.
            // Ce compteur serait incrémenté côté serveur lors de la réception du webhook Stripe.
            let orderCount = 0;
            let totalSpent = 0;
            
            try {
                const ordersSnapshot = await db.collection("orders")
                    .where("parentId", "==", parentId)
                    .where("status", "==", "paid")
                    .get();
                
                orderCount = ordersSnapshot.size;
                ordersSnapshot.forEach(orderDoc => {
                    const orderData = orderDoc.data();
                    totalSpent += orderData.amountTotal || 0; // Montant en centimes
                });
            } catch (err) {
                console.error(`Erreur calcul stats commandes pour le parent ${parentId}:`, err);
            }
            
            return {
                id: parentId,
                name: `${parentData.firstName || ""} ${parentData.lastName || ""}`.trim() || "Inconnu",
                email: parentData.email || "",
                created_at: parentData.createdAt || null,
                order_count: orderCount,
                total_spent: totalSpent // Conservé en centimes (le front-end divise par 100 pour l'affichage)
            };
        }));

        return NextResponse.json({ customers });
    } catch (error: any) {
        console.error("Error fetching admin customers:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
