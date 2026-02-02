import React from 'react';
import { MOCK_USER } from '../../data/mockUser';
import { Link } from 'react-router-dom';

const LibraryTab: React.FC = () => {
    const savedItems = MOCK_USER.savedItems;

    return (
        <div className="space-y-8">
            <div className="border-b border-naaya-cream pb-4">
                <h2 className="text-2xl font-bold text-naaya-dark font-sans">Ma Bibliothèque & Favoris</h2>
                <p className="text-naaya-dark/50">Retrouvez vos histoires favorites et vos produits mis de côté.</p>
            </div>

            {/* Section Histoires */}
            <div>
                <h3 className="text-lg font-bold text-naaya-dark mb-4 flex items-center gap-2">
                    📚 Histoires favorites
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedItems.filter(i => i.type === 'story').map((item) => (
                        <div key={item.id} className="flex gap-4 p-4 bg-naaya-cream/20 rounded-xl hover:bg-naaya-cream/40 transition-colors cursor-pointer group">
                            <div className="w-20 h-20 bg-naaya-sage/30 rounded-lg flex-shrink-0 flex items-center justify-center text-2xl shadow-inner">
                                {/* Placeholder image ou emoji */}
                                {(item.data as any)?.cover || '📖'}
                            </div>
                            <div className="flex flex-col justify-center">
                                <h4 className="font-bold text-naaya-dark group-hover:text-naaya-terracotta transition-colors">
                                    {(item.data as any)?.title || 'Histoire inconnue'}
                                </h4>
                                <p className="text-sm text-naaya-dark/60 mb-2">
                                    Ajouté le {new Date(item.dateAdded).toLocaleDateString()}
                                </p>
                                <button className="text-xs bg-naaya-dark text-white self-start px-3 py-1 rounded-full flex items-center gap-1">
                                    ▶ Écouter l'extrait
                                </button>
                            </div>
                        </div>
                    ))}
                    {savedItems.filter(i => i.type === 'story').length === 0 && (
                        <p className="text-naaya-dark/50 italic col-span-2">Aucune histoire favorite.</p>
                    )}
                </div>
            </div>

            {/* Section Wishlist Produits */}
            <div>
                <h3 className="text-lg font-bold text-naaya-dark mb-4 flex items-center gap-2">
                    ❤️ Ma liste de souhaits
                </h3>
                <div className="space-y-4">
                    {savedItems.filter(i => i.type === 'product').map((item) => (
                        <div key={item.id} className="flex items-center gap-4 border border-naaya-cream rounded-xl p-4">
                            <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                                {(item.data as any)?.images?.[0] && (
                                    <img src={(item.data as any).images[0]} className="w-full h-full object-cover" alt="" />
                                )}
                            </div>
                            <div className="flex-grow">
                                <h4 className="font-bold text-naaya-dark">{(item.data as any)?.name}</h4>
                                <p className="text-naaya-terracotta font-bold">{(item.data as any)?.price?.toFixed(2)} €</p>
                            </div>
                            <Link
                                to={`/produit/${(item.data as any)?.slug}`}
                                className="px-4 py-2 bg-naaya-cream text-naaya-dark hover:bg-naaya-terracotta hover:text-white rounded-lg transition-colors font-medium text-sm"
                            >
                                Voir
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LibraryTab;
