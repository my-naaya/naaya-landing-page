import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../data/products';
import { IconSparkles } from './Icons';

interface ProductCardProps {
    product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    return (
        <Link
            to={`/produit/${product.slug}`}
            className="group block bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-naaya-cream/20"
        >
            <div className="relative aspect-square overflow-hidden bg-naaya-cream/10">
                <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {product.isNew && (
                    <div className="absolute top-4 left-4 bg-naaya-terracotta text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                        Nouveau
                    </div>
                )}
            </div>

            <div className="p-6">
                <h3 className="text-xl font-bold text-naaya-dark mb-2 group-hover:text-naaya-terracotta transition-colors">
                    {product.name}
                </h3>
                <p className="text-naaya-dark/60 text-sm mb-4 line-clamp-2">
                    {product.description}
                </p>

                <div className="flex items-center justify-between mt-auto">
                    <span className="text-xl font-bold text-naaya-green">
                        {product.price.toFixed(2)} €
                    </span>
                    <span className="w-10 h-10 rounded-full bg-naaya-terracotta/10 text-naaya-terracotta flex items-center justify-center group-hover:bg-naaya-terracotta group-hover:text-white transition-all">
                        <IconSparkles className="w-5 h-5" />
                    </span>
                </div>
            </div>
        </Link>
    );
};

export default ProductCard;
