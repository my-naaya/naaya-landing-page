import type { Metadata } from 'next';
import React from 'react';
import AuthGuard from '@/components/auth/AuthGuard';

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: {
        template: '%s | Studio naaya',
        default: 'Studio naaya',
    },
};

export default function StudioLayout({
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
