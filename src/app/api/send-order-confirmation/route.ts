// =============================================
// Route API : /api/send-order-confirmation (DÉSACTIVÉE)
// =============================================
// Cette route publique a été définitivement désactivée pour des raisons
// de sécurité et d'intégrité des données. L'expédition des e-mails
// de confirmation est désormais gérée exclusivement côté serveur
// par le webhook Stripe sécurisé (functions/index.js).
//
// Elle retourne systématiquement HTTP 410 (Gone).
// Aucun traitement de données entrantes, aucun appel Brevo,
// et aucune interaction Firestore ne sont effectués.
// =============================================

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
    return NextResponse.json(
        {
            success: false,
            error: "Cette route est définitivement désactivée. Les e-mails de confirmation sont traités exclusivement par le webhook serveur sécurisé.",
        },
        { status: 410 }
    );
}

export async function GET() {
    return NextResponse.json(
        {
            success: false,
            error: "Cette route est définitivement désactivée.",
        },
        { status: 410 }
    );
}
