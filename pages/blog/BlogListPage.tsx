import React, { useEffect, useState } from 'react';
import { getPosts, WPPost } from '../../lib/wpApi';
import BlogPostCard from '../../components/BlogPostCard';

const BlogListPage: React.FC = () => {
    const [posts, setPosts] = useState<WPPost[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                setLoading(true);
                // Récupérer les 12 derniers articles
                const data = await getPosts({ per_page: 12 });
                setPosts(data);
                setError(null);
            } catch (err) {
                console.error(err);
                setError("Impossible de charger les articles du blog.");
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
        // Scroll to top
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-white font-body">
            {/* HERO SECTION - Style unifié avec Home & Univers */}
            <div className="bg-naaya-dark text-naaya-cream py-20 pt-32 md:py-32 px-4 text-center relative overflow-hidden">
                {/* Shapes décoratifs */}
                <div className="absolute top-0 left-0 w-64 h-64 bg-naaya-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-80 h-80 bg-naaya-green rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-x-1/2 translate-y-1/2"></div>

                <div className="relative z-10 max-w-4xl mx-auto">
                    <span className="inline-block py-1 px-3 rounded-full bg-naaya-terracotta/20 text-naaya-terracotta text-sm font-bold uppercase tracking-widest mb-4 border border-naaya-terracotta/20 font-sans">
                        Inspiration & Culture
                    </span>
                    <h1 className="text-4xl md:text-6xl font-bold font-sans mb-6 tracking-tight">
                        Le Blog <span className="text-naaya-terracotta">naaya</span>
                    </h1>
                    <p className="text-lg md:text-xl font-medium opacity-80 max-w-2xl mx-auto leading-relaxed">
                        Explorez nos articles sur l'éducation, l'éveil culturel, la parentalité positive et les coulisses de nos aventures sans écran.
                    </p>
                </div>
            </div>

            {/* CONTENU DU BLOG */}
            <div className="py-20 px-4 md:px-6 bg-naaya-cream/20">
                <div className="max-w-7xl mx-auto">

                    {/* Loading State - Skeleton Cards */}
                    {loading && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-white rounded-3xl h-[400px] shadow-sm border border-naaya-cream animate-pulse overflow-hidden flex flex-col">
                                    <div className="h-48 bg-gray-200 w-full"></div>
                                    <div className="p-8 space-y-4 flex-1">
                                        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                                        <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-naaya-cream p-12 max-w-2xl mx-auto">
                            <div className="text-5xl mb-6">📡</div>
                            <h2 className="text-2xl font-bold text-naaya-dark font-sans mb-2">Impossible de charger les articles</h2>
                            <p className="text-naaya-dark/60 font-body">{error}</p>
                            <button
                                onClick={() => window.location.reload()}
                                className="mt-8 px-6 py-3 bg-naaya-dark text-white rounded-full font-bold hover:bg-naaya-terracotta transition-colors"
                            >
                                Réessayer
                            </button>
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && !error && posts.length === 0 && (
                        <div className="text-center py-20">
                            <h3 className="text-2xl text-naaya-dark font-sans font-bold">C'est un peu vide ici...</h3>
                            <p className="text-naaya-dark/60 mt-2">D'excellents articles sont en cours de rédaction ! ✍️</p>
                        </div>
                    )}

                    {/* Posts Grid */}
                    {!loading && !error && posts.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                            {posts.map((post) => (
                                <BlogPostCard key={post.id} post={post} />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* SECTION NEWSLETTER (Rappel) */}
            <div className="bg-naaya-terracotta text-white py-20 px-4 text-center">
                <div className="max-w-3xl mx-auto space-y-6">
                    <h2 className="text-3xl md:text-4xl font-bold font-sans">Ne manquez aucun article</h2>
                    <p className="text-lg opacity-90 max-w-xl mx-auto font-body">
                        Inscrivez-vous à notre newsletter pour recevoir nos derniers conseils, histoires et actualités directement dans votre boîte mail.
                    </p>
                    <a
                        href="/#newsletter"
                        className="inline-block bg-white text-naaya-terracotta px-10 py-4 rounded-full font-bold text-lg shadow-xl hover:bg-naaya-cream hover:scale-105 transition-all mt-4 font-sans"
                    >
                        Je m'abonne
                    </a>
                </div>
            </div>
        </div>
    );
};

export default BlogListPage;
