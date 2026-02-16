import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: {
        template: '%s | Espace Client Naaya',
        default: 'Espace Client Naaya',
    },
};

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            {children}
        </>
    );
}
