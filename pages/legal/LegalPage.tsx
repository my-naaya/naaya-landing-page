import React, { useEffect, useState } from 'react';
import { getPageBySlug, WPPage } from '../../lib/wpApi';
import { LegalPageConfig, legalPagesConfig } from '../../config/legalPages';

interface LegalPageProps {
    config: LegalPageConfig;
}

const LegalPage: React.FC<LegalPageProps> = ({ config }) => {
    const [page, setPage] = useState<WPPage | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<boolean>(false);

    useEffect(() => {
        const fetchPage = async () => {
            try {
                setLoading(true);
                const data = await getPageBySlug(config.wpSlug);
                if (data) {
                    setPage(data);
                    document.title = `${data.title.rendered} - naaya`;
                } else {
                    console.warn(`Page légale non trouvée pour le slug: ${config.wpSlug}`);
                    setError(true);
                }
            } catch (err) {
                console.error(err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchPage();
        window.scrollTo(0, 0);
    }, [config.wpSlug]);

    if (loading) {
        return (
            <div className="min-h-screen bg-naaya-cream/10 pt-32 pb-20 px-4">
                <div className="max-w-3xl mx-auto animate-pulse bg-white p-8 rounded-2xl shadow-sm">
                    <div className="h-10 bg-gray-200 rounded w-1/2 mb-8 mx-auto"></div>
                    <div className="space-y-4">
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !page) {
        return (
            <div className="min-h-screen bg-naaya-cream/10 pt-32 pb-20 px-4 flex flex-col items-center">
                <h1 className="text-3xl font-bold text-naaya-dark mb-4 p-12">{config.title}</h1>
                <div className="bg-white p-8 rounded-2xl shadow-sm max-w-3xl w-full text-center">
                    <p className="text-naaya-dark/60">
                        Le contenu de cette page est temporairement indisponible. <br />
                        Veuillez réessayer plus tard ou nous contacter.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-naaya-cream/10 pt-32 pb-20 px-4">
            <div className="max-w-4xl mx-auto bg-white p-8 md:p-16 rounded-3xl shadow-sm border border-naaya-cream">
                <h1
                    className="text-3xl md:text-4xl font-bold font-sans text-naaya-dark mb-12 text-center"
                    dangerouslySetInnerHTML={{ __html: page.title.rendered }}
                />

                <div
                    className="prose prose-naaya max-w-none text-naaya-dark/80 text-justify
                    prose-headings:font-sans prose-headings:font-bold prose-headings:text-naaya-dark prose-headings:mt-8
                    prose-p:mb-4 prose-p:leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: page.content.rendered }}
                />
            </div>
        </div>
    );
};

export default LegalPage;
