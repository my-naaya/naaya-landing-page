import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface BlogCardProps {
    title: string;
    excerpt: string;
    category: string;
    image: string;
    slug: string;
    priority?: boolean;
}

const BlogCard: React.FC<BlogCardProps> = ({ title, excerpt, category, image, slug, priority = false }) => {
    return (
        <Link href={`/blog/${slug}`} className="flex flex-col gap-4 group cursor-pointer">
            <div className="w-full aspect-[4/3] bg-naaya-elm/10 rounded-2xl relative overflow-hidden shadow-sm group-hover:shadow-md transition-shadow duration-300">
                <Image
                    src={image}
                    alt={title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    priority={priority}
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-naaya-terracotta uppercase tracking-wide shadow-sm">
                    {category}
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <h3 className="text-2xl font-bold text-naaya-dark group-hover:text-naaya-terracotta transition-colors font-heading leading-tight">
                    {title}
                </h3>
                <p className="text-naaya-dark/70 line-clamp-2 leading-relaxed font-medium">
                    {excerpt}
                </p>
                <div className="flex items-center text-sm font-bold text-naaya-terracotta mt-1">
                    <span>Lire l'article</span>
                    <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
                </div>
            </div>
        </Link>
    );
};

export default BlogCard;
