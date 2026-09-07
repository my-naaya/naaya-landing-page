import { NextRequest, NextResponse } from 'next/server';

// ==========================================================
// Route API : /api/send-contact
// Gère l'envoi des messages du formulaire de contact Naaya
// Sécurité : Rate Limiting (5 requêtes / 15 min par IP) + Honeypot anti-spam
// ==========================================================

// Rate Limiter en mémoire : Stocke les horodatages des requêtes par adresse IP
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 5; // Maximum 5 messages par 15 minutes

function isRateLimited(ip: string): boolean {
    const now = Date.now();
    const timestamps = rateLimitMap.get(ip) || [];
    
    // Nettoyer les requêtes hors de la fenêtre glissante
    const recentTimestamps = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW_MS);
    
    if (recentTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
        return true;
    }
    
    recentTimestamps.push(now);
    rateLimitMap.set(ip, recentTimestamps);
    return false;
}

export async function POST(req: NextRequest) {
    try {
        // 1. Récupération de l'adresse IP du client
        const forwardedFor = req.headers.get('x-forwarded-for');
        const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : '127.0.0.1';

        // 2. Vérification Anti-Abus : Rate Limiting
        if (isRateLimited(ip)) {
            return NextResponse.json(
                { 
                    success: false, 
                    error: "Trop de messages envoyés en peu de temps. Veuillez patienter 15 minutes avant de réessayer." 
                },
                { status: 429 }
            );
        }

        // 3. Extraction et validation des données du formulaire
        const body = await req.json();
        const { name, email, subject, message, honeypot } = body;

        // Piège à robot (Honeypot) : si ce champ caché est rempli, on rejette silencieusement
        if (honeypot && String(honeypot).trim().length > 0) {
            console.warn(`[Anti-Spam] Honeypot déclenché depuis l'IP ${ip}`);
            // On simule un succès pour ne pas donner d'indice au bot
            return NextResponse.json({ success: true, message: "Message reçu." });
        }

        if (!name || !email || !subject || !message) {
            return NextResponse.json(
                { success: false, error: "Tous les champs (nom, email, sujet, message) sont obligatoires." },
                { status: 400 }
            );
        }

        // Validation basique de l'adresse email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return NextResponse.json(
                { success: false, error: "L'adresse email fournie est invalide." },
                { status: 400 }
            );
        }

        // 4. Transmission du message
        // Option A : Appel à la Cloud Function Firebase si l'URL est configurée
        const functionsBaseUrl = process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL || "https://europe-west1-naaya-landing-page-v37b8.cloudfunctions.net";
        
        let sent = false;
        try {
            const cfResponse = await fetch(`${functionsBaseUrl}/sendContactEmail`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, subject, message }),
            });

            if (cfResponse.ok) {
                sent = true;
            } else {
                console.warn(`[Contact API] Cloud Function a retourné ${cfResponse.status}, tentative de fallback...`);
            }
        } catch (cfErr) {
            console.warn("[Contact API] Échec d'appel Cloud Function, tentative fallback Brevo:", cfErr);
        }

        // Option B : Fallback direct Brevo si configuré côté serveur
        if (!sent && process.env.BREVO_API_KEY) {
            try {
                const brevoResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
                    method: 'POST',
                    headers: {
                        'accept': 'application/json',
                        'api-key': process.env.BREVO_API_KEY,
                        'content-type': 'application/json',
                    },
                    body: JSON.stringify({
                        sender: { name: "Formulaire naaya", email: "contact@my-naaya.com" },
                        to: [{ email: "contact@my-naaya.com", name: "Équipe naaya" }],
                        replyTo: { email, name },
                        subject: `[naaya Contact] ${subject} - ${name}`,
                        htmlContent: `
                            <div style="font-family: sans-serif; color: #1a281f; padding: 20px;">
                                <h2 style="color: #e94e16;">Nouveau message reçu depuis my-naaya.com</h2>
                                <p><strong>Expéditeur :</strong> ${name} (&lt;${email}&gt;)</p>
                                <p><strong>Sujet :</strong> ${subject}</p>
                                <hr style="border: 1px solid #eee; margin: 20px 0;" />
                                <p style="white-space: pre-wrap; line-height: 1.6;">${message}</p>
                            </div>
                        `,
                    }),
                });

                if (brevoResponse.ok) {
                    sent = true;
                } else {
                    const errData = await brevoResponse.json();
                    console.error("[Contact API] Erreur API Brevo direct:", errData);
                }
            } catch (brevoErr) {
                console.error("[Contact API] Erreur Brevo direct:", brevoErr);
            }
        }

        if (!sent) {
            return NextResponse.json(
                { success: false, error: "Impossible d'acheminer le message actuellement. Veuillez réessayer plus tard ou nous écrire directement à contact@my-naaya.com." },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Votre message a été envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.",
        });

    } catch (error) {
        console.error("[Contact API] Erreur non gérée:", error);
        return NextResponse.json(
            { success: false, error: "Une erreur inattendue est survenue sur le serveur." },
            { status: 500 }
        );
    }
}
