import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPostBySlug, WPPost, getFeaturedImage } from '../../lib/wpApi';
import { IconCheck } from '../../components/Icons'; // Réutilisation icone si dispo, sinon on peut s'en passer

const BlogPostPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const [post, setPost] = useState<WPPost | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<boolean>(false);

    useEffect(() => {
        const fetchPost = async () => {
            if (!slug) return;

            try {
                setLoading(true);
                const data = await getPostBySlug(slug);
                if (data) {
                    setPost(data);
                    // Update Page Title
                    document.title = `${data.title.rendered} - Blog naaya`;
                } else {
                    setError(true);
                }
            } catch (err) {
                console.error(err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
        window.scrollTo(0, 0);
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen bg-white pt-32 pb-20 px-4">
                <div className="max-w-3xl mx-auto animate-pulse max-w-2xl">
                    <div className="h-8 bg-gray-200 rounded w-3/4 mb-6"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-12"></div>
                    <div className="h-64 bg-gray-200 rounded-2xl mb-8"></div>
                    <div className="space-y-4">
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-naaya-cream/30 px-4">
                <h1 className="text-3xl font-bold text-naaya-dark mb-4 font-heading">Article introuvable</h1>
                <p className="text-naaya-dark/60 mb-8">Désolé, l'article que vous cherchez n'existe pas ou a été déplacé.</p>
                <Link to="/blog" className="bg-naaya-terracotta text-white px-6 py-3 rounded-full font-bold hover:bg-naaya-terracotta-light transition-colors font-heading">
                    Retour au blog
                </Link>
            </div>
        );
    }

    const featuredImage = getFeaturedImage(post);
    const date = new Date(post.date).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    return (
        <article className="min-h-screen bg-white pt-32 pb-20">
            <div className="max-w-4xl mx-auto px-4 md:px-6">
                {/* Header Article */}
                <header className="mb-10 text-center md:text-left">
                    <div className="mb-4">
                        <Link to="/blog" className="text-sm font-bold text-naaya-terracotta hover:underline">
                            ← Retour au blog
                        </Link>
                    </div>

                    <h1
                        className="text-3xl md:text-5xl font-bold font-heading text-naaya-dark mb-6 leading-tight"
                        dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                    />

                    <div className="flex items-center justify-center md:justify-start gap-4 text-sm text-naaya-dark/60">
                        <span>Publié le {date}</span>
                        {/* Auteur si dispo */}
                        {post._embedded?.author && (
                            <>
                                <span>•</span>
                                <span>Par {post._embedded.author[0].name}</span>
                            </>
                        )}
                    </div>
                </header>

                {/* Featured Image */}
                {featuredImage && (
                    <div className="mb-12 rounded-3xl overflow-hidden shadow-sm border border-naaya-cream/50 aspect-video">
                        <img
                            src={featuredImage}
                            alt={post.title.rendered}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                {/* Content */}
                {/* Note: WordPress content contains HTML. We need styling for it. */}
                <div
                    className="prose prose-lg prose-naaya max-w-none text-naaya-dark/80 
                    prose-headings:font-heading prose-headings:font-bold prose-headings:text-naaya-dark
                    prose-a:text-naaya-terracotta prose-a:no-underline hover:prose-a:underline
                    prose-img:rounded-2xl"
                    dangerouslySetInnerHTML={{ __html: post.content.rendered }}
                />

                {/* Footer Article */}
                <hr className="my-12 border-naaya-cream" />

                <div className="text-center">
                    <h4 className="font-bold text-naaya-dark mb-4">Vous avez aimé cet article ?</h4>
                    <p className="mb-6">Partagez l'aventure naaya autour de vous.</p>
                    {/* Placeholder share buttons */}
                </div>
            </div>
        </article>
    );
};

export default BlogPostPage;
