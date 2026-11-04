import { NextResponse } from "next/server";
import { getAdminFirestore, verifyAdminRequest } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
    try {
        // 1. Contrôle d'accès strict : vérification du jeton et privilèges admin
        const adminUser = await verifyAdminRequest(request);

        const body = await request.json().catch(() => ({}));
        const action = body.action || "list";

        const db = getAdminFirestore();
        const anomaliesCollection = db.collection("payment_anomalies");

        // Action : Mise à jour du statut de traitement avec note d'audit
        if (action === "update_status") {
            const { anomalyId, status, auditNote } = body;

            if (!anomalyId) {
                return NextResponse.json(
                    { error: "Identifiant d'anomalie (anomalyId) manquant." },
                    { status: 400 }
                );
            }

            const validStatuses = ["requires_manual_action", "requires_investigation", "in_progress", "resolved"];
            if (!status || !validStatuses.includes(status)) {
                return NextResponse.json(
                    { error: `Statut invalide. Valeurs autorisées : ${validStatuses.join(", ")}.` },
                    { status: 400 }
                );
            }

            const anomalyRef = anomaliesCollection.doc(anomalyId);
            const anomalySnap = await anomalyRef.get();

            if (!anomalySnap.exists) {
                return NextResponse.json(
                    { error: `Incident ${anomalyId} introuvable.` },
                    { status: 404 }
                );
            }

            const anomalyData = anomalySnap.data() as any;
            const nowIso = new Date().toISOString();

            const existingAuditTrail = Array.isArray(anomalyData.auditTrail)
                ? anomalyData.auditTrail
                : [];

            const newAuditEntry = {
                status,
                auditNote: auditNote?.trim() || null,
                updatedBy: adminUser.email || adminUser.uid || "admin",
                updatedAt: nowIso,
            };

            const updatedData = {
                status,
                lastAuditNote: auditNote?.trim() || anomalyData.lastAuditNote || null,
                lastHandledBy: adminUser.email || adminUser.uid || "admin",
                updatedAt: nowIso,
                auditTrail: [...existingAuditTrail, newAuditEntry],
            };

            await anomalyRef.set(updatedData, { merge: true });

            return NextResponse.json({
                success: true,
                anomalyId,
                status,
                auditNote: auditNote?.trim() || null,
                updatedAt: nowIso,
            });
        }

        // Action par défaut : Consultation et listing des incidents
        const snapshot = await anomaliesCollection.get();
        const anomalies = snapshot.docs.map((doc) => {
            const data = doc.data();

            // Sérialisation sécurisée des timestamps Firestore
            let detectedAt = data.detectedAt;
            if (detectedAt && typeof detectedAt.toDate === "function") {
                detectedAt = detectedAt.toDate().toISOString();
            } else if (detectedAt && detectedAt._seconds) {
                detectedAt = new Date(detectedAt._seconds * 1000).toISOString();
            }

            let updatedAt = data.updatedAt;
            if (updatedAt && typeof updatedAt.toDate === "function") {
                updatedAt = updatedAt.toDate().toISOString();
            } else if (updatedAt && updatedAt._seconds) {
                updatedAt = new Date(updatedAt._seconds * 1000).toISOString();
            }

            return {
                id: doc.id,
                ...data,
                detectedAt: detectedAt || null,
                updatedAt: updatedAt || null,
            };
        });

        // Tri par date de détection décroissante (plus récent d'abord)
        anomalies.sort((a, b) => {
            const dateA = a.detectedAt ? new Date(a.detectedAt).getTime() : 0;
            const dateB = b.detectedAt ? new Date(b.detectedAt).getTime() : 0;
            return dateB - dateA;
        });

        return NextResponse.json({
            success: true,
            anomalies,
            count: anomalies.length,
        });

    } catch (error: any) {
        console.error("[api/admin/payment-anomalies] Erreur:", error);
        const status = error.message?.includes("privilèges administrateur")
            ? 403
            : (error.message?.includes("Jeton") ? 401 : 500);

        return NextResponse.json({ error: error.message }, { status });
    }
}
