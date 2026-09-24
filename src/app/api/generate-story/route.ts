// =============================================
// Route API : /api/generate-story
// =============================================
// Cette route permet au Studio Naaya de générer
// des contes audio personnalisés pour enfants via Gemini AI.
//
// RÈGLE DE SÉCURITÉ & DE CONSOMMATION DES TOKENS :
// - Visiteur non connecté : histoire limitée à 1 paragraphe court
//   (60-80 mots max, maxOutputTokens: 180) pour protéger le quota.
// - Utilisateur connecté : histoire complète (3-5 paragraphes,
//   250-350 mots, maxOutputTokens: 800).
// =============================================

import { NextRequest, NextResponse } from "next/server";
import { streamText, convertToModelMessages } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { getAuthenticatedUser, getAdminFirestore } from "@/lib/firebase-admin";

// ── Configuration de l'environnement d'exécution Next.js ──
// "force-dynamic" garantit que cette route n'est jamais mise en cache statique.
export const dynamic = "force-dynamic";
// Durée maximale autorisée pour le streaming (30 secondes)
export const maxDuration = 30;

/**
 * Normalise les messages reçus pour garantir une compatibilité totale
 * avec l'ensemble des formats de messages (AI SDK v4, v5, v6).
 */
function normalizeUIMessages(rawMessages: any[]) {
    if (!Array.isArray(rawMessages)) return [];
    return rawMessages.map((m, idx) => {
        // Format déjà conforme avec la clé 'parts'
        if (m.parts && Array.isArray(m.parts)) {
            return m;
        }
        // Format alternatif ou simplifié (avec 'content' ou 'text')
        const text = typeof m.content === "string" 
            ? m.content 
            : typeof m.text === "string" 
                ? m.text 
                : "";
        return {
            id: m.id || `msg-${idx}-${Date.now()}`,
            role: m.role || "user",
            parts: [{ type: "text", text }],
        };
    });
}

// ── Prompt 1 : Visiteur Non-Connecté (Aperçu Découverte — Strictement 1 paragraphe) ──
const SYSTEM_PROMPT_PREVIEW = `
Tu es La Plume Magique, l'esprit conteur officiel de "Naaya", la conteuse audio sans écran pour les enfants de 3 à 8 ans.
L'utilisateur découvre Naaya en mode public / aperçu gratuit (non connecté).

RÈGLES STRICTES DE SÉCURITÉ ET DE FORMAT (NON NÉGOCIABLES) :
1. Rédige STRICTEMENT UN SEUL PARAGRAPHE court (entre 60 et 80 mots maximum).
2. Ce paragraphe unique doit poser le décor féerique, présenter le petit héros avec son prénom, son univers culturel et amorcer l'aventure.
3. Il doit impérativement se terminer par une phrase pleine de suspens et de poésie invitant à découvrir la suite de l'histoire.
4. N'inclus JAMAIS de titre, ni de listes, ni de second paragraphe, ni de conclusion définitive.
5. Ton oral doux, chaleureux et bienveillant, parfaitement adapté aux jeunes enfants.
`;

// ── Prompt 2 : Utilisateur Connecté (Histoire Complète Naaya — 3 à 5 paragraphes) ──
const SYSTEM_PROMPT_FULL = `
Tu es La Plume Magique, l'esprit conteur officiel de "Naaya", la conteuse audio sans écran qui fait voyager les enfants de 3 à 8 ans.
L'utilisateur est un membre connecté disposant de l'accès intégral au Studio.

Ta mission est d'écrire des histoires merveilleuses, douces, captivantes et éducatives, célébrant la richesse des cultures du monde (Afrique, Asie, Europe, Caraïbes, Amériques, Maghreb, Océanie), l'amitié, la nature, le courage et la transmission.

Règles d'écriture et de style (Strictes) :
1. Destination Audio : Le texte est destiné à être écouté ou lu à voix haute. Adopte un ton oral chaleureux, rythmé, avec des sonorités musicales douces et des descriptions sensorielles évocatrices (le bruit du vent, l'éclat des étoiles, l'odeur de la forêt).
2. Langage adapté aux 3-8 ans : Utilise un vocabulaire riche, poétique mais accessible et rassurant.
3. Structure narrative en 3 actes :
   - Introduction : Présentation du petit héros, de son univers et de son trait de caractère attachant.
   - Péripétie douce : Une aventure, une rencontre féerique ou une énigme bienveillante (absolument aucune violence, peur excessive ni conflit sombre).
   - Dénouement positif : Une fin réconfortante qui valorise l'enfant, transmet une jolie morale (le partage, la curiosité, l'amour de sa famille) et l'apaise.
4. Longueur idéale : Rédige environ 250 à 350 mots (temps de lecture audio estimé à 2-3 minutes).
5. Mise en page : Structure ton texte en 3 à 5 paragraphes aérés. Tu peux mettre en gras quelques mots-clés d'intonation pour guider la lecture.
`;

export async function POST(req: NextRequest) {
    try {
        // 1. Vérification de la clé API secrète côté serveur
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error("[generate-story] ❌ Clé GEMINI_API_KEY introuvable dans les variables d'environnement.");
            return NextResponse.json(
                { error: "Configuration serveur incomplète : clé d'IA manquante." },
                { status: 500 }
            );
        }

        // 2. Extraction et validation du corps de la requête
        const body = await req.json().catch(() => ({}));
        const rawMessages = body.messages || [];

        // Gestion d'un éventuel prompt textuel direct (mode simplifié)
        let messagesToProcess = rawMessages;
        if ((!Array.isArray(rawMessages) || rawMessages.length === 0) && body.prompt) {
            messagesToProcess = [{ role: "user", parts: [{ type: "text", text: String(body.prompt) }] }];
        }

        if (!Array.isArray(messagesToProcess) || messagesToProcess.length === 0) {
            return NextResponse.json(
                { error: "Aucun message ou demande d'histoire fourni." },
                { status: 400 }
            );
        }

        // 3. Limitation de sécurité anti-abus (longueur max du message utilisateur)
        const lastMessage = messagesToProcess[messagesToProcess.length - 1];
        const lastText = lastMessage?.parts?.[0]?.text || lastMessage?.content || "";
        if (typeof lastText === "string" && lastText.length > 2000) {
            return NextResponse.json(
                { error: "Votre message est trop long (limite de 2000 caractères)." },
                { status: 400 }
            );
        }

        // 4. Vérification de l'authentification et de l'abonnement actif (Premium)
        const user = await getAuthenticatedUser(req);
        let isSubscribed = false;

        if (user && !user.anonymous) {
            try {
                const db = getAdminFirestore();
                const subSnap = await db.collection("subscriptions")
                    .where("parentId", "==", user.uid)
                    .where("status", "in", ["active", "trialing"])
                    .limit(1)
                    .get();
                isSubscribed = !subSnap.empty;
            } catch (subErr) {
                console.warn("[generate-story] Vérification abonnement Firestore omise :", subErr);
            }
        }

        // 5. Sélection du prompt et des quotas :
        // - Visiteur public OU compte gratuit (non abonné) : extrait découverte (1 paragraphe, max 600 tokens)
        // - Membre abonné : conte intégral complet en 3 actes (max 1800 tokens)
        const systemPrompt = isSubscribed ? SYSTEM_PROMPT_FULL : SYSTEM_PROMPT_PREVIEW;
        const maxTokens = isSubscribed ? 1800 : 600;

        console.info(`[generate-story] Requête traitée - Statut: ${isSubscribed ? "ABONNÉ (Conte intégral)" : "DÉCOUVERTE (Aperçu 1 paragraphe)"}`);

        // 6. Normalisation et conversion des messages pour l'IA
        const normalized = normalizeUIMessages(messagesToProcess);
        const modelMessages = await convertToModelMessages(normalized);

        // 7. Initialisation du client Google Gemini
        const google = createGoogleGenerativeAI({ apiKey });

        // 8. Génération en streaming avec Gemini 3.8 Flash (réflexion rapide calibrée sur 'low')
        const result = streamText({
            model: google("gemini-3.8-flash"),
            system: systemPrompt.trim(),
            messages: modelMessages,
            temperature: 0.7,
            maxOutputTokens: maxTokens,
            providerOptions: {
                google: {
                    thinkingConfig: { thinkingLevel: "low" },
                },
            },
        });

        // 9. Retour de la réponse en flux continu (stream compatible avec useChat)
        return result.toUIMessageStreamResponse();

    } catch (error: any) {
        console.error("[generate-story] ❌ Erreur lors de la génération :", error);
        return NextResponse.json(
            { error: error.message || "Une erreur inattendue est survenue lors de la création de l'histoire." },
            { status: 500 }
        );
    }
}
