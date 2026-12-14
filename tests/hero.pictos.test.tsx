import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import Hero from '@/components/Hero';

vi.mock('next/image', () => ({
    default: ({ src, alt, fill, priority, unoptimized, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean; unoptimized?: boolean }) => (
        <img src={src} alt={alt} {...props} />
    ),
}));

vi.mock('next/link', () => ({
    default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
        <a href={href} {...props}>{children}</a>
    ),
}));

describe('Composant Hero — Intégration des 6 pictos SVG en arrière-plan', () => {
    afterEach(() => {
        cleanup();
    });

    it('n affiche pas le calque de pictos par défaut (ex: pages Ulule / Salon)', () => {
        const { container } = render(<Hero />);
        const bgLayer = container.querySelector('[data-testid="hero-background-pictos"]');
        expect(bgLayer).toBeNull();
    });

    it('affiche exactement 6 pictos SVG décoratifs derrière le contenu quand showBackgroundPictos est activé', () => {
        const { container } = render(<Hero showBackgroundPictos />);

        const bgLayer = container.querySelector('[data-testid="hero-background-pictos"]');
        expect(bgLayer).not.toBeNull();
        expect(bgLayer?.getAttribute('aria-hidden')).toBe('true');
        expect(bgLayer?.className).toContain('z-0');
        expect(bgLayer?.className).toContain('pointer-events-none');

        const contentLayer = container.querySelector('.relative.z-10');
        expect(contentLayer).not.toBeNull();

        const imgs = bgLayer?.querySelectorAll('img');
        expect(imgs?.length).toBe(6);

        const expectedSources = [
            '/assets/pictos/picto-fusee.svg',
            '/assets/pictos/picto-globe.svg',
            '/assets/pictos/picto-feuille.svg',
            '/assets/pictos/picto-coeur.svg',
            '/assets/pictos/picto-sans-ecran.svg',
            '/assets/pictos/picto-boite-outils.svg',
        ];

        const renderedSources = Array.from(imgs ?? []).map((img) => img.getAttribute('src'));
        expect(renderedSources).toEqual(expectedSources);

        Array.from(imgs ?? []).forEach((img) => {
            expect(img.getAttribute('alt')).toBe('');
        });
    });
});
