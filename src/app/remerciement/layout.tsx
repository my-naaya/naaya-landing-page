import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: 'Merci ! - Naaya',
};

export default function RemerciementLayout({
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
