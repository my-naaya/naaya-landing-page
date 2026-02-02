import React, { useEffect } from 'react';
import { products } from '../data/products';
import ProductCard from '../components/ProductCard';

const ShopPage: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="bg-naaya-cream min-h-screen py-16 md:py-24">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="text-center mb-16 animate-fade-in-up">
                    <span className="inline-block px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-naaya-terracotta/10 text-naaya-terracotta text-xs md:text-sm font-bold uppercase tracking-widest mb-4">
                        La Boutique
                    </span>
                    <h1 className="text-4xl md:text-6xl font-bold text-naaya-dark font-serif mb-6">
                        Trésors pour petits explorateurs
                    </h1>
                    <p className="text-lg md:text-xl text-naaya-dark/60 max-w-2xl mx-auto">
                        Découvrez nos boîtes à histoires et nos collections de contes pour éveiller l'imaginaire.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ShopPage;
