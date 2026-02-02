import React from 'react';
import { WPPost, getFeaturedImage } from '../../lib/wpApi';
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
        <article className="group bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full border border-naaya-cream/80">
            {/* Image mise en avant */}
            <Link to={`/blog/${post.slug}`} className="block overflow-hidden h-56 relative bg-naaya-cream">
                {featuredImage ? (
                    <img
                        src={featuredImage}
                        alt={post.title.rendered}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-naaya-dark/20 bg-naaya-cream/50">
                        <span className="text-4xl mb-2">📝</span>
                        <span className="text-sm font-bold uppercase tracking-wider">naaya</span>
                    </div>
                )}
                {/* Date Badge */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-naaya-dark shadow-sm font-sans">
                    {date}
                </div>
            </Link>

            <div className="p-8 flex flex-col flex-grow">
                <Link to={`/blog/${post.slug}`} className="block mb-3">
                    <h3
                        className="text-xl md:text-2xl font-bold text-naaya-dark font-sans leading-tight group-hover:text-naaya-terracotta transition-colors line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                    />
                </Link>

                <div
                    className="text-naaya-dark/60 text-sm md:text-base leading-relaxed mb-6 line-clamp-3 processed-html font-body flex-grow"
                    dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
                />

                <div className="mt-auto pt-4 border-t border-naaya-cream/50">
                    <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center text-naaya-terracotta font-bold text-sm tracking-wide hover:underline font-sans group/link"
                    >
                        Lire l'article
                        <svg className="w-4 h-4 ml-1 transform group-hover/link:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                    </Link>
                </div>
            </div>
        </article>
    );
};

export default BlogPostCard;
