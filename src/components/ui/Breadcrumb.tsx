import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface BreadcrumbProps {
    items: BreadcrumbItem[];
    className?: string;
}

/**
 * Composant Fil d'Ariane (Breadcrumb) accessible et réutilisable.
 * Affiche le chemin de navigation hiérarchique pour orienter le visiteur.
 */
export default function Breadcrumb({ items, className = '' }: BreadcrumbProps) {
    if (!items || items.length === 0) return null;

    return (
        <nav
            aria-label="Fil d'Ariane"
            className={`font-quicksand text-xs sm:text-sm text-naaya-dark/60 ${className}`}
        >
            <ol className="flex flex-wrap items-center gap-1.5">
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;

                    return (
                        <li key={index} className="inline-flex items-center gap-1.5">
                            {index > 0 && (
                                <ChevronRight
                                    className="w-3.5 h-3.5 text-naaya-dark/40 flex-shrink-0"
                                    aria-hidden="true"
                                />
                            )}
                            {item.href && !isLast ? (
                                <Link
                                    href={item.href}
                                    className="hover:text-naaya-terracotta transition-colors font-medium"
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <span
                                    className="text-naaya-dark/85 font-bold truncate max-w-[220px] sm:max-w-xs"
                                    aria-current={isLast ? 'page' : undefined}
                                >
                                    {item.label}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
