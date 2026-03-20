import React from 'react';
import type { Metadata } from 'next';
import LoginForm from '@/components/auth/LoginForm';

// ─────────────────────────────────────────────
// Métadonnées SEO de la page de connexion
// ─────────────────────────────────────────────
export const metadata: Metadata = {
    title: 'Connexion – naaya',
    description: 'Connectez-vous à votre espace naaya pour accéder à vos histoires et gérer votre boîte à contes.',
    // Empêche l'indexation de la page de connexion par les moteurs de recherche
    robots: {
        index: false,
        follow: false,
    },
};

// ─────────────────────────────────────────────
// Page publique de connexion / inscription
// Accessible via /connexion (sans authentification requise)
// Le formulaire redirige vers /dashboard après connexion réussie
// ATTENTION : Cette page n'est PAS listée dans la Nav ni la Sidebar
// ─────────────────────────────────────────────
export default function ConnexionPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-naaya-cream">
            <LoginForm />
        </div>
    );
}
