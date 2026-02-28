import { google } from '@ai-sdk/google';
import { streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
    try {
        const { messages } = await req.json();

        const result = streamText({
            model: google('models/gemini-3-flash'),
            system: "Tu es un conteur pour enfants. Écris des histoires douces, adaptées à l'âge spécifié, avec un vocabulaire riche mais compréhensible. Utilise le formatage Markdown pour mettre en gras les noms des personnages.",
            messages,
            temperature: 0.7,
        });

        return result.toTextStreamResponse();
    } catch (error) {
        console.error("Erreur lors de la génération de l'histoire:", error);
        return new Response(JSON.stringify({ error: "Erreur lors de la génération" }), { status: 500 });
    }
}
