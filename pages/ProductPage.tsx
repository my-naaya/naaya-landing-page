import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { products } from '../data/products';
import { IconSparkles } from '../components/Icons';

const ProductPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const product = products.find(p => p.slug === slug);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    if (!product) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center bg-naaya-cream p-4">
                <h2 className="text-3xl font-bold text-naaya-dark mb-4">Oups ! Produit introuvable</h2>
                <p className="text-naaya-dark/60 mb-8">Il semblerait que cet objet magique se soit envolé.</p>
                <Link
                    to="/boutique"
                    className="bg-naaya-terracotta text-white px-6 py-3 rounded-full font-bold hover:bg-naaya-dark transition-colors"
                >
                    Retour à la boutique
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-naaya-cream min-h-screen py-12 md:py-20">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                {/* Breadcrumb */}
                <div className="mb-8 text-sm text-naaya-dark/50">
                    <Link to="/" className="hover:text-naaya-terracotta">Accueil</Link>
                    <span className="mx-2">/</span>
                    <Link to="/boutique" className="hover:text-naaya-terracotta">Boutique</Link>
                    <span className="mx-2">/</span>
                    <span className="text-naaya-dark font-medium">{product.name}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-start">
                    {/* Image Gallery */}
                    <div className="space-y-4">
                        <div className="aspect-square bg-white rounded-[2rem] overflow-hidden shadow-lg border border-naaya-cream/20 relative">
                            <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        {/* Additional images placeholder */}
                        <div className="grid grid-cols-4 gap-4">
                            {product.images.map((img, idx) => (
                                <div key={idx} className={`aspect-square rounded-xl overflow-hidden cursor-pointer border-2 ${idx === 0 ? 'border-naaya-terracotta' : 'border-transparent'}`}>
                                    <img src={img} alt="" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Product Details */}
                    <div>
                        {product.isNew && (
                            <span className="inline-block bg-naaya-terracotta/10 text-naaya-terracotta text-xs font-bold px-3 py-1 rounded-full mb-4">
                                Nouveauté
                            </span>
                        )}
                        <h1 className="text-3xl md:text-5xl font-bold text-naaya-dark font-serif mb-4">
                            {product.name}
                        </h1>
                        <p className="text-2xl text-naaya-green font-bold mb-6">
                            {product.price.toFixed(2)} €
                        </p>

                        <div className="prose prose-lg text-naaya-dark/70 mb-8">
                            <p>{product.details}</p>
                        </div>

                        <div className="mb-8">
                            <h3 className="font-bold text-naaya-dark mb-4">Caractéristiques magiques :</h3>
                            <ul className="space-y-2">
                                {product.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-naaya-dark/80">
                                        <IconSparkles className="w-5 h-5 text-naaya-terracotta flex-shrink-0 mt-0.5" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button
                            className="w-full md:w-auto bg-naaya-terracotta text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-[#ff5e23] hover:shadow-[0_0_30px_rgba(233,78,22,0.4)] transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
                            onClick={() => alert('Le module de paiement sera bientôt disponible ! 💳')}
                        >
                            <span>Ajouter au panier</span>
                        </button>

                        <p className="text-xs text-naaya-dark/40 mt-4 text-center md:text-left">
                            Livraison offerte dès 50€ d'achat. Expédition sous 48h.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductPage;
