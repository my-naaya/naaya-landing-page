import React from 'react';
import type { Metadata } from 'next';
import BlogHero from '@/components/blog/BlogHero';
import BlogContent from '@/components/blog/BlogContent';
import BlogNewsletter from '@/components/blog/BlogNewsletter';
import { BLOG_POSTS } from '@/data/blogArticles';

// ==========================================================
// Page principale /blog/ - Hub SEO naaya
// Mots-clés : "blog histoires du soir et vie sans écran"
// Objectif : Hub de jus SEO vers les articles & /boutique/ + Capture Liste d'attente
// ==========================================================

export const metadata: Metadata = {
    title: 'Blog histoires du soir et vie sans écran | naaya',
    description:
        'Conseils bienveillants pour éloigner les enfants des écrans, rituels du coucher sereins et contes audio du monde. Grandir et rêver au naturel avec naaya.',
    alternates: {
        canonical: 'https://my-naaya.com/blog/',
    },
    robots: {
        index: true,
        follow: true,
    },
    openGraph: {
        title: 'Blog histoires du soir et vie sans écran | naaya',
        description:
            'Conseils bienveillants pour éloigner les enfants des écrans, rituels du coucher sereins et contes audio du monde. Grandir et rêver au naturel avec naaya.',
        url: 'https://my-naaya.com/blog/',
        siteName: 'naaya',
        locale: 'fr_FR',
        type: 'website',
        images: [
            {
                url: '/assets/header-child.webp',
                width: 1200,
                height: 630,
                alt: 'Blog histoires du soir et vie sans écran naaya',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Blog histoires du soir et vie sans écran | naaya',
        description:
            'Conseils bienveillants pour éloigner les enfants des écrans, rituels du coucher sereins et contes audio du monde.',
        images: ['/assets/header-child.webp'],
    },
};

export default function BlogPage() {
    // Données structurées Schema.org pour le Hub Blog
    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Blog',
                '@id': 'https://my-naaya.com/blog/#blog',
                url: 'https://my-naaya.com/blog/',
                name: 'Le carnet des veillées naaya',
                description:
                    'Blog histoires du soir et vie sans écran : conseils pour éloigner les enfants des écrans, rituels du coucher et contes audio du monde.',
                publisher: {
                    '@type': 'Organization',
                    name: 'naaya',
                    url: 'https://my-naaya.com',
                    logo: {
                        '@type': 'ImageObject',
                        url: 'https://my-naaya.com/assets/logo-naaya.webp',
                    },
                },
                inLanguage: 'fr-FR',
                blogPost: BLOG_POSTS.map((post) => ({
                    '@type': 'BlogPosting',
                    headline: post.title,
                    description: post.excerpt,
                    url: `https://my-naaya.com/blog/${post.slug}/`,
                    datePublished: '2026-11-01',
                    image: post.image.startsWith('http')
                        ? post.image
                        : `https://my-naaya.com${post.image}`,
                    author: {
                        '@type': 'Person',
                        name: post.author.name,
                        image: post.author.avatar,
                    },
                })),
            },
            {
                '@type': 'BreadcrumbList',
                '@id': 'https://my-naaya.com/blog/#breadcrumb',
                itemListElement: [
                    {
                        '@type': 'ListItem',
                        position: 1,
                        name: 'Accueil',
                        item: 'https://my-naaya.com/',
                    },
                    {
                        '@type': 'ListItem',
                        position: 2,
                        name: 'Blog',
                        item: 'https://my-naaya.com/blog/',
                    },
                ],
            },
        ],
    };

    return (
        <div className="min-h-screen bg-naaya-cream pb-12 font-quicksand">
            {/* Balisage sémantique JSON-LD */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Acte 1 : En-tête éditorial avec H1 et lien /boutique/ */}
            <BlogHero />

            {/* Acte 2 : Filtres thématiques et grille d'articles */}
            <BlogContent />

            {/* Acte 3 : Point de capture liste d'attente (Crowdfunding) */}
            <BlogNewsletter />
        </div>
    );
}
