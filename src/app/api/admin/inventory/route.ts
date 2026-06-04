import { NextResponse } from "next/server";
import { getAdminFirestore, verifyAdminRequest } from "@/lib/firebase-admin";

export async function POST(request: Request) {
    try {
        // Sécurisation : validation de la session et des droits administrateur
        await verifyAdminRequest(request);

        const db = getAdminFirestore();
        const [inventorySnap, audiosSnap] = await Promise.all([
            db.collection("inventory").orderBy("type", "desc").get(),
            db.collection("audios").get()
        ]);

        const inventory = inventorySnap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        const audios = audiosSnap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        return NextResponse.json({ inventory, audios });
    } catch (error: any) {
        console.error("Error fetching admin inventory:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
