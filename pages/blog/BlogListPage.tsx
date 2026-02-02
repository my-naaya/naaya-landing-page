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
        <div className="min-h-screen bg-naaya-cream/30 pt-32 pb-20">
            {/* Header */}
            <div className="text-center mb-16 px-4">
                <h1 className="text-4xl md:text-5xl font-bold font-sans text-naaya-dark mb-4">Le Blog naaya</h1>
                <p className="text-lg md:text-xl text-naaya-dark/70 max-w-2xl mx-auto">
                    Découvrez nos articles sur l'éducation, les cultures du monde et l'éveil des enfants sans écran.
                </p>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-6">
                {/* Loading State */}
                {loading && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl h-96 animate-pulse">
                                <div className="h-48 bg-gray-200 rounded-t-2xl"></div>
                                <div className="p-6 space-y-4">
                                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                                    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="text-center py-20">
                        <div className="text-4xl mb-4">😕</div>
                        <h2 className="text-2xl font-bold text-naaya-dark mb-2">Oups, une erreur est survenue</h2>
                        <p className="text-naaya-dark/60">{error}</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && posts.length === 0 && (
                    <div className="text-center py-20">
                        <p className="text-xl text-naaya-dark/60">Aucun article publié pour le moment.</p>
                    </div>
                )}

                {/* Posts Grid */}
                {!loading && !error && posts.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {posts.map((post) => (
                            <BlogPostCard key={post.id} post={post} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BlogListPage;
