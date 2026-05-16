import { NextResponse } from "next/server";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { campaigns } from "@/config/contest-campaign";

// Zod schema for server-side validation
const entrySchema = z.object({
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères.").max(50, "Le prénom est trop long."),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères.").max(50, "Le nom est trop long."),
  email: z.string().email("Veuillez fournir une adresse email valide.").max(100, "L'email est trop long."),
  instagram: z.string().max(30, "Le compte Instagram est trop long.").optional().transform(val => val ? val.replace('@', '') : ''),
  favoriteHero: z.string().max(200, "La réponse est trop longue.").optional(),
  campaign: z.string(),
  source: z.string(),
  rulesAccepted: z.literal(true, {
    errorMap: () => ({ message: "Vous devez accepter le règlement du jeu-concours." }),
  }),
  privacyAccepted: z.literal(true, {
    errorMap: () => ({ message: "Vous devez accepter la politique de confidentialité." }),
  }),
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
      // .create() will throw an error if the document already exists
      await entriesRef.doc(deterministicId).create(newEntry);
    } catch (err: any) {
      // Firestore returns ALREADY_EXISTS code 6
      if (err.code === 6) {
        return NextResponse.json(
          { success: false, error: "Cet email participe déjà à ce concours." },
          { status: 400 }
        );
      }
      throw err;
    }

    return NextResponse.json({ success: true, message: "Votre participation a été enregistrée avec succès !" });
  } catch (error) {
    console.error("Erreur lors de l'inscription au concours:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Données invalides.", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Une erreur est survenue lors de l'enregistrement." },
      { status: 500 }
    );
  }
}
