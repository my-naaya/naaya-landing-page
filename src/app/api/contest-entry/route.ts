// Force le rendu dynamique : cette route fait des écritures en base—jamais de cache statique Next.js.
// (les routes POST sont dynamiques par défaut, mais on le documente explicitement)
export const dynamic = 'force-dynamic';

import { NextResponse } from "next/server";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { campaigns } from "@/config/contest-campaign";

// Helper de sanitisation pour éliminer les caractères de contrôle indésirables
const sanitizeString = (val: string) => val.trim().replace(/[\r\n\t]/g, " ");

// Zod schema for server-side validation
const entrySchema = z.object({
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères.").max(50, "Le prénom est trop long.").transform(sanitizeString),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères.").max(50, "Le nom est trop long.").transform(sanitizeString),
  email: z.string().email("Veuillez fournir une adresse email valide.").max(100, "L'email est trop long.").transform(val => val.trim().toLowerCase()),
  instagram: z.string().max(30, "Le compte Instagram est trop long.").optional().transform(val => val ? val.replace('@', '').trim() : ''),
  favoriteHero: z.string().max(200, "La réponse est trop longue.").optional().transform(val => val ? sanitizeString(val) : ''),
  campaign: z.string(),
  source: z.string(),
  rulesAccepted: z.literal(true, { message: "Vous devez accepter le règlement du jeu-concours." }),
  privacyAccepted: z.literal(true, { message: "Vous devez accepter la politique de confidentialité." }),
  newsletterAccepted: z.boolean().optional().default(false),
  // Honeypot field - should be empty
  website: z.string().max(0).optional().or(z.literal('')),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Honeypot check - if website is filled, it's likely a bot
    if (body.website) {
      // Return success to fool the bot, but don't save
      return NextResponse.json({ success: true, message: "Inscription enregistrée." });
    }

    // Validate request body
    const validatedData = entrySchema.parse(body);
    
    // Get campaign config for versioning
    const activeCampaign = campaigns[validatedData.campaign];
    if (!activeCampaign) {
      return NextResponse.json(
        { success: false, error: "Campagne invalide ou introuvable." },
        { status: 400 }
      );
    }
    
    // Normalize email for deterministic ID
    const normalizedEmail = validatedData.email.trim().toLowerCase();
    const deterministicId = `${validatedData.campaign}__${normalizedEmail}`;

    const db = getAdminFirestore();
    const entriesRef = db.collection("contest_entries");

    // Save to Firestore
    const newEntry = {
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      email: normalizedEmail,
      instagram: validatedData.instagram || null,
      favoriteHero: validatedData.favoriteHero || null,
      campaign: validatedData.campaign,
      source: validatedData.source,
      rulesAccepted: validatedData.rulesAccepted,
      rulesVersion: activeCampaign.rulesVersion,
      privacyAccepted: validatedData.privacyAccepted,
      privacyVersion: activeCampaign.privacyVersion,
      newsletterAccepted: validatedData.newsletterAccepted,
      consentCapturedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    };

    try {
      // .create() échouera si le document existe déjà (code gRPC 6 = ALREADY_EXISTS)
      await entriesRef.doc(deterministicId).create(newEntry);
    } catch (err: unknown) {
      // Code gRPC 6 = ALREADY_EXISTS : email déjà enregistré pour cette campagne
      if ((err as { code?: number })?.code === 6) {
        return NextResponse.json(
          { success: false, error: "Cet email participe déjà à ce concours." },
          { status: 400 }
        );
      }
      // Erreur Firestore inattendue — logger le code gRPC pour faciliter le debug
      const grpcCode = (err as { code?: number })?.code ?? "N/A";
      const grpcDetails = (err as { details?: string })?.details ?? (err as Error)?.message ?? "Inconnu";
      console.error(`[contest-entry] Erreur Firestore — gRPC code=${grpcCode} (7=PERMISSION_DENIED, 14=UNAVAILABLE) : ${grpcDetails}`);
      throw err;
    }

    return NextResponse.json({ success: true, message: "Votre participation a été enregistrée avec succès !" });
  } catch (error: unknown) {
    // --- Cas 1 : Erreur d'initialisation du SDK Admin (config, credentials manquants) ---
    const errorMessage = (error as Error)?.message ?? "";
    if (errorMessage.includes("[firebase-admin]")) {
      console.error("[contest-entry] Erreur d'initialisation Firebase Admin SDK :", errorMessage);
      return NextResponse.json(
        { success: false, error: "Erreur de configuration serveur. Veuillez réessayer plus tard." },
        { status: 503 }
      );
    }

    // --- Cas 2 : Erreur de validation Zod (données invalides depuis le client) ---
    if (error instanceof z.ZodError) {
      console.warn("[contest-entry] Validation échouée :", error.issues);
      return NextResponse.json(
        { success: false, error: "Données invalides.", details: error.issues },
        { status: 400 }
      );
    }

    // --- Cas 3 : Erreur Firestore ou erreur inattendue ---
    console.error("[contest-entry] Erreur inattendue lors de l'inscription :", error);
    return NextResponse.json(
      { success: false, error: "Une erreur est survenue lors de l'enregistrement." },
      { status: 500 }
    );
  }
}
