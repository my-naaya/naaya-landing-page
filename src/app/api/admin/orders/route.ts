import { NextResponse } from "next/server";
import { getAdminFirestore, verifyAdminRequest } from "@/lib/firebase-admin";

export async function POST(request: Request) {
    try {
        // Sécurisation : validation de la session et des droits administrateur
        await verifyAdminRequest(request);

        const db = getAdminFirestore();
        // orderBy created_at desc
        const snapshot = await db.collection("orders").orderBy("created_at", "desc").get();
        const orders = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            // Ensure Dates/Timestamps are safely serialized if needed
        }));

        return NextResponse.json({ orders });
    } catch (error: any) {
        console.error("Error fetching admin orders:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
