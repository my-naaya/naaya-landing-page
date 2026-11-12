/**
 * Rate Limiter léger en mémoire pour protéger les endpoints sensibles
 * (génération audio TTS, IA Gemini, formulaires) contre les attaques par déni de service et surcoûts d'API.
 */

interface RateLimitRecord {
    count: number;
    resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

// Nettoyage périodique pour éviter toute fuite de mémoire
if (typeof setInterval !== "undefined") {
    const interval = setInterval(() => {
        const now = Date.now();
        for (const [key, record] of rateLimitMap.entries()) {
            if (now > record.resetTime) {
                rateLimitMap.delete(key);
            }
        }
    }, 60000); // Nettoyage chaque minute
    if (interval.unref) {
        interval.unref(); // Permet au processus Node de ne pas rester bloqué
    }
}

/**
 * Vérifie si une clé (IP ou UID) a dépassé la limite autorisée.
 * @param key Identifiant unique du client (IP ou ID utilisateur)
 * @param limit Nombre maximal de requêtes autorisées
 * @param windowMs Durée de la fenêtre en millisecondes (10 minutes par défaut)
 */
export function checkRateLimit(
    key: string,
    limit: number = 5,
    windowMs: number = 10 * 60 * 1000
): { success: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const record = rateLimitMap.get(key);

    if (!record || now > record.resetTime) {
        rateLimitMap.set(key, {
            count: 1,
            resetTime: now + windowMs,
        });
        return { success: true, remaining: limit - 1, resetTime: now + windowMs };
    }

    if (record.count >= limit) {
        return { success: false, remaining: 0, resetTime: record.resetTime };
    }

    record.count += 1;
    return { success: true, remaining: limit - record.count, resetTime: record.resetTime };
}

/**
 * Extrait l'adresse IP du client depuis les en-têtes HTTP de la requête.
 */
export function getClientIp(req: Request): string {
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) {
        return forwarded.split(",")[0].trim();
    }
    const realIp = req.headers.get("x-real-ip");
    if (realIp) {
        return realIp.trim();
    }
    return "127.0.0.1";
}
