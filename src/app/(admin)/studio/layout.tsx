import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
    robots: {
        index: true,
        follow: true,
    },
    title: {
        template: '%s | Studio Naaya',
        default: 'Studio Naaya - Créez l\'histoire magique de votre enfant',
    },
    description: "Personnalisez et donnez vie à un conte unique sans écran pour votre enfant avec La Plume Magique de Naaya.",
};

export default function StudioLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-naaya-cream flex flex-col">
            {children}
        </div>
    );
}
