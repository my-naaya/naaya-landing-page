import { NextResponse } from 'next/server';
import { BrevoClient } from '@getbrevo/brevo';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, subject, message } = body;

        if (!name || !email || !subject || !message) {
            return NextResponse.json(
                { success: false, error: "Tous les champs sont requis." },
                { status: 400 }
            );
        }

        if (!process.env.BREVO_API_KEY) {
            console.error("ERREUR FATALE: La variable d'environnement BREVO_API_KEY est manquante.");
            return NextResponse.json(
                { success: false, error: "Clé API manquante" },
                { status: 500 }
            );
        }

        const brevo = new BrevoClient({
            apiKey: process.env.BREVO_API_KEY
        });

        await brevo.transactionalEmails.sendTransacEmail({
            subject: `[naaya] Nouveau message de ${name}`,
            htmlContent: `
                <div style="font-family: sans-serif; color: #333;">
                    <h2>Nouveau message depuis le formulaire de contact naaya</h2>
                    <p>Vous avez reçu un message de : <strong>${name}</strong> (${email})</p>
                    <p><strong>Sujet :</strong> ${subject}</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                    <p><strong>Message :</strong></p>
                    <p style="white-space: pre-wrap;">${message.replace(/\n/g, '<br/>')}</p>
                </div>
            `,
            sender: { name: "Formulaire naaya", email: "contact@my-naaya.com" },
            to: [{ email: "contact@my-naaya.com", name: "Équipe naaya" }],
            replyTo: { email: email, name: name }
        });

        return NextResponse.json({ success: true, message: "Email envoyé avec succès" });

    } catch (error) {
        console.error("Erreur Brevo détaillée:", error);
        return NextResponse.json(
            { success: false, error: "L'envoi de l'email a échoué." },
            { status: 500 }
        );
    }
}
