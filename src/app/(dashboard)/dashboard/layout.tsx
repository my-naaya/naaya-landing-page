import type { Metadata } from 'next';
import React from 'react';
import AuthGuard from '@/components/auth/AuthGuard';

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: {
        template: '%s | Espace Client naaya',
        default: 'Espace Client naaya',
    },
};

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthGuard>
            {children}
        </AuthGuard>
    );
}
