// =============================================
// Route API : /api/get-draft
// =============================================
// Récupère un brouillon d'histoire sauvegardé
// depuis son identifiant unique draftId.
// =============================================

import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const draftId = searchParams.get("draftId");

        if (!draftId) {
            return NextResponse.json(
                { success: false, error: "Identifiant draftId manquant." },
                { status: 400 }
            );
        }

        const db = getAdminFirestore();
        const doc = await db.collection("story_drafts").doc(draftId).get();

        if (!doc.exists) {
            return NextResponse.json(
                { success: false, error: "Brouillon introuvable ou expiré." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            draft: doc.data(),
        });

    } catch (error: any) {
        console.error("[get-draft] ❌ Erreur :", error);
        return NextResponse.json(
            { success: false, error: "Erreur lors de la récupération du brouillon." },
            { status: 500 }
        );
    }
}
