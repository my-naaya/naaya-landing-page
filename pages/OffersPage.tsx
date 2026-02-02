import React, { useState, useEffect } from 'react';
import { offers } from '../data/offers';
import OfferCard from '../components/OfferCard';

const OffersPage: React.FC = () => {
    // État pour le switch Mensuel / Annuel
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="bg-naaya-cream min-h-screen pt-12 pb-24">
            <div className="max-w-7xl mx-auto px-4 md:px-6">

                {/* Header avec Titre + Switcher */}
                <div className="text-center mb-16 max-w-3xl mx-auto">
                    <h1 className="text-4xl md:text-5xl font-bold text-naaya-dark font-sans mb-6">
                        Choisissez la formule idéale pour votre famille
                    </h1>
                    <p className="text-lg text-naaya-dark/70 mb-10">
                        Que vous souhaitiez juste la boîte ou une expérience illimitée, naaya s'adapte à vos besoins.
                    </p>

                    {/* Switcher Mensuel / Annuel */}
                    <div className="inline-flex items-center bg-white p-1.5 rounded-full shadow-md border border-naaya-cream/50 relative">
                        <button
                            onClick={() => setBillingCycle('monthly')}
                            className={`px-6 py-2 rounded-full text-sm font-bold transition-all relative z-10 ${billingCycle === 'monthly' ? 'text-naaya-dark' : 'text-naaya-dark/50 hover:text-naaya-dark'
                                }`}
                        >
                            Mensuel
                        </button>
                        <button
                            onClick={() => setBillingCycle('yearly')}
                            className={`px-6 py-2 rounded-full text-sm font-bold transition-all relative z-10 flex items-center gap-2 ${billingCycle === 'yearly' ? 'text-naaya-dark' : 'text-naaya-dark/50 hover:text-naaya-dark'
                                }`}
                        >
                            Annuel
                            <span className="text-[10px] bg-naaya-green/10 text-naaya-green px-2 py-0.5 rounded-full border border-naaya-green/20">
                                -15%
                            </span>
                        </button>

                        {/* Indicateur glissant (visuel) */}
                        <div
                            className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-naaya-cream/40 rounded-full transition-transform duration-300 ease-out border border-naaya-dark/5 ${billingCycle === 'yearly' ? 'translate-x-[calc(100%+6px)]' : 'translate-x-0'
                                }`}
                        ></div>
                    </div>
                </div>

                {/* Grille des Offres */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start max-w-6xl mx-auto">
                    {/* 
                       Note UX : On map les offres. 
                       L'offre 'naayaPlus' (milieu) sera automatiquement mise en avant par le composant OfferCard via la prop 'highlighted'.
                    */}
                    {offers.map((offer) => (
                        <OfferCard
                            key={offer.id}
                            offer={offer}
                            billingCycle={billingCycle}
                        />
                    ))}
                </div>

                {/* Section FAQ ou Réassurance bas de page (Optionnel) */}
                <div className="mt-20 text-center border-t border-naaya-dark/5 pt-12">
                    <p className="text-naaya-dark/60 font-medium mb-4">Une question sur les abonnements ?</p>
                    <div className="flex flex-wrap justify-center gap-8 text-sm">
                        <span className="flex items-center gap-2 text-naaya-dark/80">
                            🔒 Paiement sécurisé
                        </span>
                        <span className="flex items-center gap-2 text-naaya-dark/80">
                            ✨ Annulation facile en 1 clic
                        </span>
                        <span className="flex items-center gap-2 text-naaya-dark/80">
                            📞 Support client dédié 7j/7
                        </span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default OffersPage;
