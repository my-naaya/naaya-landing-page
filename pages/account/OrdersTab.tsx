import React from 'react';
import { MOCK_USER } from '../../data/mockUser';

const OrdersTab: React.FC = () => {
    const orders = MOCK_USER.orders;

    return (
        <div className="space-y-6">
            <div className="border-b border-naaya-cream pb-4 flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-naaya-dark font-sans">Mes Commandes</h2>
                    <p className="text-naaya-dark/50">Suivez et recupérez vos factures.</p>
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="text-center py-16 bg-naaya-cream/30 rounded-2xl">
                    <p className="text-xl mb-2">📦</p>
                    <p className="text-naaya-dark/70 font-medium">Aucune commande pour le moment.</p>
                    <button className="mt-4 text-naaya-terracotta font-bold hover:underline">Aller à la boutique</button>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <div key={order.id} className="border border-naaya-cream rounded-2xl p-6 hover:shadow-md transition-shadow">
                            <div className="flex flex-wrap justify-between items-start gap-4 mb-4 pb-4 border-b border-naaya-cream/50">
                                <div>
                                    <p className="text-xs text-naaya-dark/50 uppercase font-bold">Commande</p>
                                    <p className="font-bold text-naaya-dark">{order.id}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-naaya-dark/50 uppercase font-bold">Date</p>
                                    <p className="text-naaya-dark">{new Date(order.date).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-naaya-dark/50 uppercase font-bold">Total</p>
                                    <p className="font-bold text-naaya-dark">{order.total.toFixed(2)} {order.currency}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-naaya-dark/50 uppercase font-bold">Statut</p>
                                    <span className={`inline-block px-2 py-1 rounded text-xs font-bold mt-1
                                        ${order.status === 'delivered' ? 'bg-naaya-green/10 text-naaya-green' :
                                            order.status === 'processing' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}
                                    `}>
                                        {order.status === 'delivered' ? 'Livrée' : order.status}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {order.items.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-4">
                                        <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                            {item.image && <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />}
                                        </div>
                                        <div className="flex-grow">
                                            <p className="font-medium text-naaya-dark">{item.productName}</p>
                                            <p className="text-sm text-naaya-dark/60">Qté: {item.quantity}</p>
                                        </div>
                                        <p className="font-medium text-naaya-dark">{item.price.toFixed(2)} €</p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 flex gap-4 pt-4">
                                <button className="text-sm border border-naaya-dark/20 px-4 py-2 rounded-lg hover:bg-naaya-dark hover:text-white transition-colors">
                                    Voir détails
                                </button>
                                <button className="text-sm text-naaya-terracotta font-medium hover:underline">
                                    Télécharger la facture
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrdersTab;
