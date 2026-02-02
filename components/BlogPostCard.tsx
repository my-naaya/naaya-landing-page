import React from 'react';
import { WPPost, getFeaturedImage } from '../lib/wpApi';
import { Link } from 'react-router-dom';

interface BlogPostCardProps {
    post: WPPost;
}

const BlogPostCard: React.FC<BlogPostCardProps> = ({ post }) => {
    const featuredImage = getFeaturedImage(post);
    const date = new Date(post.date).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    return (
        <article className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col h-full border border-naaya-cream">
            {/* Image mise en avant */}
            <div className="aspect-video bg-naaya-cream relative overflow-hidden">
                {featuredImage ? (
                    <img
                        src={featuredImage}
                        alt={post.title.rendered}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl bg-naaya-cream/50">
                        📰
                    </div>
                )}
            </div>

            <div className="p-6 flex flex-col flex-grow">
                <div className="mb-3">
                    <span className="text-xs font-bold text-naaya-terracotta uppercase tracking-wider">
                        {date}
                    </span>
                </div>

                <h3 className="text-xl font-bold text-naaya-dark font-sans mb-3 line-clamp-2" dangerouslySetInnerHTML={{ __html: post.title.rendered }} />

                <div
                    className="text-naaya-dark/70 text-sm mb-6 line-clamp-3 processed-html"
                    dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
                />

                <div className="mt-auto">
                    <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center text-naaya-dark font-bold hover:text-naaya-terracotta transition-colors group"
                    >
                        Lire la suite
                        <span className="ml-2 transform group-hover:translate-x-1 transition-transform">→</span>
                    </Link>
                </div>
            </div>
        </article>
    );
};

export default BlogPostCard;
