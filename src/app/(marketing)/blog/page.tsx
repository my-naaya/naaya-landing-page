import React from 'react';
import type { Metadata } from 'next';
import BlogHero from '@/components/blog/BlogHero';
import BlogContent from '@/components/blog/BlogContent';
import BlogNewsletter from '@/components/blog/BlogNewsletter';

export const metadata: Metadata = {
    title: 'Le Journal de naaya - Histoires, Éducation et Coulisses',
    description: 'Explorez le blog de naaya : conseils pour l\'éveil audio des enfants, coulisses de notre fabrication française et réflexions sur l\'éducation positive et la diversité.',
    openGraph: {
        title: 'Le Journal de naaya - Histoires, Éducation et Coulisses',
        description: 'Découvrez nos articles sur l\'éducation positive, le sans-écran et la diversité culturelle.',
        url: 'https://my-naaya.com/blog',
        siteName: 'naaya',
        locale: 'fr_FR',
        type: 'website',
    },
    robots: {
        index: false,
        follow: false,
    },
    alternates: {
        canonical: "/blog",
    }
};

export default function BlogPage() {
    return (
        <main className="min-h-screen bg-naaya-cream pb-12">
            <BlogHero />
            <BlogContent />
            <BlogNewsletter />
        </main>
    );
}
