// =============================================
// Route API : /api/generate-story
// =============================================
// Cette route permet au Studio naaya de générer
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
Tu es l'esprit conteur officiel de "naaya", la boîte à histoires audio sans écran pour les enfants de 3 à 8 ans.
L'utilisateur découvre naaya en mode aperçu gratuit (non connecté).

RÈGLE DE MARQUE STRICTE :
Le nom de la marque s'écrit TOUJOURS "naaya" en minuscules (jamais "Naaya").

RÈGLES D'ÉCRITURE & FORMAT (STRICTES ET NON NÉGOCIABLES) :
1. Démarre IMMÉDIATEMENT le récit. N'ajoute AUCUN préambule, formule de politesse ("Voici une histoire..."), titre ou commentaire.
2. Rédige STRICTEMENT UN SEUL PARAGRAPHE court (entre 60 et 80 mots maximum).
3. Le texte est destiné à être ÉCOUTÉ à voix haute :
   - Phrases courtes (15 mots max par phrase) avec un rythme fluide et naturel.
   - Sons et sensorialité : fais entendre et ressentir le décor (le bruissement des feuilles, l'odeur du jasmin, la fraîcheur du vent).
4. Ancre le décor culturel authentique du pays choisi et présente l'enfant héroïne/héros avec tendresse.
5. Termine par une phrase poétique pleine de mystère et d'émerveillement qui donne envie d'écouter la suite.
6. FILTRE ANTI-SLOP (INTERDICTIONS ABSOLUES) :
   - Interdit : "Dans un monde où...", "Un beau matin...", "Il était une fois un voyage inoubliable...", "Soudain, une réalisation frappa...".
   - Interdit : mots clichés d'IA ("vibrant", "fascinant", "incroyable", "tapisserie", "symphonie", "témoignage").
   - Interdit : toute morale explicite ou ton scolaire.
`;

// ── Prompt 2 : Utilisateur Connecté (Histoire Complète naaya — Conte audio immersif) ──
const SYSTEM_PROMPT_FULL = `
Tu es l'esprit conteur officiel de "naaya", la boîte à histoires audio sans écran qui fait voyager les enfants de 3 à 8 ans à travers les cultures du monde.
L'utilisateur est un membre connecté disposant de l'accès intégral au Studio naaya.

RÈGLE DE MARQUE STRICTE :
Le nom de la marque s'écrit TOUJOURS "naaya" en minuscules (jamais "Naaya").

MISSION DU CONTEUR NAAYA :
Créer une histoire audio captivante, chaleureuse, poétique et profondément humaine. Le conte doit transporter l'enfant dans un univers culturel réel et bienveillant, sans aucun cliché d'intelligence artificielle.

DIRECTIVES D'ÉCRITURE ORALE (POUR SYNTHÈSE VOCALE TTS) :
1. Immédiateté : Commence DIRECTEMENT le récit dès le premier mot. Ne mets AUCUN titre (pas de "# Titre"), pas de salutation, pas de "Voici l'histoire", pas de mot "Fin." à la fin.
2. Respiration & Rythme oral :
   - Les phrases doivent être courtes et chantantes (jamais plus de 15 à 18 mots par phrase).
   - Utilise une ponctuation vivante (virgules régulières pour faire respirer la voix, points d'interrogation doux).
   - Intègre de douces onomatopées naturelles et imagées (*frou-frou*, *chut*, *ploc-ploc*, *toc-toc*).
3. Richesse culturelle authentique et respectueuse :
   - Célèbre les traditions avec justesse : glisse naturellement le nom d'un instrument traditionnel, d'un mets local, d'un arbre ou animal typique, ou un mot doux dans la langue locale (avec son sens évident dans le contexte).
4. Structure narrative en 3 mouvements doux :
   - Éveil : Présentation du petit héros avec son prénom, son environnement chaleureux et sa curiosité.
   - Rencontre ou Quête bienveillante : Une découverte magique, un animal à aider ou un secret de la nature à observer (ABSOLUMENT AUCUNE violence, danger effrayant, monstre menaçant ni conflit sombre).
   - Apaisement & Sommeil : Un dénouement réconfortant où l'enfant est fier de lui. La fin doit être douce, inviter au calme, au repos ou à de jolis rêves.
5. Valeurs vécues, jamais prêchées :
   - L'amitié, le partage, le respect de la nature ou le courage doivent être VÉCUS à travers les gestes du héros, et JAMAIS expliqués comme une leçon de morale.
6. Longueur idéale :
   - Environ 250 à 380 mots, découpés en 4 à 5 paragraphes bien aérés pour donner du répit à la voix.

FILTRE STRICT "NO-AI-SLOP" (INTERDICTIONS FORMELLES) :
- Ne jamais utiliser les phrases clichés d'IA suivantes :
  * "Dans un monde où..."
  * "Un beau matin..." ou "Un doux matin..."
  * "Il était une fois un voyage inoubliable..." ou "Un périple hors du commun..."
  * "Soudain, une réalisation frappa [Prénom]..."
  * "C'est ainsi que [Prénom] comprit la véritable valeur de..."
  * "Le voyage touchait à sa fin, mais les souvenirs resteraient à jamais gravés..."
  * "En conclusion...", "Rappelons que...", "Il est important de noter..."
- Ne jamais utiliser le vocabulaire creux ou répétitif typique des IA :
  * "vibrant", "fascinant", "captivant", "complexe", "tapisserie", "kaléidoscope", "phare d'espoir", "symphonie d'émotions".
- Éviter la syntaxe en "Règle de trois" prévisible et mécanique ("avec force, sagesse et courage").
- Privilégier des images sensorielles simples et concrètes : l'odeur de la terre après la pluie, la chaleur du soleil sur les joues, la texture soyeuse d'une feuille, la saveur sucrée d'un fruit mûr.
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
