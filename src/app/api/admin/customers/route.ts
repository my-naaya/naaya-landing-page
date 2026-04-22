import { NextResponse } from "next/server";
import { getAdminFirestore } from "@/lib/firebase-admin";

export async function POST() {
    try {
        const db = getAdminFirestore();
        const snapshot = await db.collection("customers").get();
        const customers = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        return NextResponse.json({ customers });
    } catch (error: any) {
        console.error("Error fetching admin customers:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
