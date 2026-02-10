import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PricingOffer } from '../data/offers';
import { IconCheck, IconStar, IconSparkles } from './Icons';

interface OfferCardProps {
    offer: PricingOffer;
    billingCycle: 'monthly' | 'yearly';
}

const OfferCard: React.FC<OfferCardProps> = ({ offer, billingCycle }) => {
    const navigate = useNavigate();
    const isYearly = billingCycle === 'yearly';

    // Calcul du prix affiché selon le cycle
    let displayPrice = 0;
    let periodLabel = "";
    let savingsLabel = "";

    if (offer.tier === 'basic') {
        displayPrice = offer.price.oneShot || 0;
        periodLabel = "Paiement unique";
    } else {
        if (isYearly && offer.price.yearly) {
            displayPrice = offer.price.yearly;
            periodLabel = "/ an";
            // Calcul économie vs mensuel
            if (offer.price.monthly) {
                const totalMonthly = offer.price.monthly * 12;
                const savings = totalMonthly - offer.price.yearly;
                savingsLabel = `Économisez ${savings.toFixed(0)}€ / an`;
            }
        } else {
            displayPrice = offer.price.monthly || 0;
            periodLabel = "/ mois";
            savingsLabel = "Sans engagement";
        }
    }

    // Gestion visuelle de la carte mise en avant (naaya+)
    const cardStyles = offer.highlighted
        ? 'border-2 border-naaya-terracotta transform md:-translate-y-4 shadow-xl z-10'
        : 'border border-naaya-cream shadow-sm hover:shadow-md';

    const buttonStyles = offer.highlighted
        ? 'bg-naaya-terracotta text-white hover:bg-naaya-terracotta-light hover:shadow-lg'
        : 'bg-naaya-dark text-white hover:bg-black';

    return (
        <div className={`bg-white rounded-3xl p-6 md:p-8 flex flex-col relative transition-all duration-300 ${cardStyles}`}>

            {/* Badge "Populaire" */}
            {offer.badge && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-naaya-terracotta text-white px-4 py-1 rounded-full text-sm font-bold shadow-md whitespace-nowrap z-20">
                    <span className="flex items-center gap-1">
                        <IconStar className="w-4 h-4 text-yellow-300 fill-current" />
                        {offer.badge}
                    </span>
                </div>
            )}

            {/* En-tête */}
            <div className="text-center mb-6">
                {offer.tier === 'premium' && <IconSparkles className="w-8 h-8 text-yellow-500 mx-auto mb-2" />}
                <h3 className="text-2xl font-bold text-naaya-dark font-heading">{offer.name}</h3>
                <p className="text-naaya-dark/60 text-sm mt-2 min-h-[40px]">{offer.description}</p>
            </div>

            {/* Prix */}
            <div className="text-center mb-8 bg-naaya-cream/20 py-4 rounded-xl">
                <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-extrabold text-naaya-dark">{displayPrice.toFixed(displayPrice % 1 === 0 ? 0 : 2).replace('.', ',')}€</span>
                    <span className="text-naaya-dark/60 font-medium">{periodLabel}</span>
                </div>
                {savingsLabel && (
                    <p className={`text-xs font-bold mt-1 ${offer.tier === 'basic' ? 'text-naaya-dark/40' : 'text-naaya-green'}`}>
                        {savingsLabel}
                    </p>
                )}
            </div>

            {/* Liste des avantages */}
            <div className="flex-grow space-y-4 mb-8">
                {offer.features.map((feature, idx) => {
                    // Mettre en gras les mots clés si besoin, ou des features spécifiques
                    const isKeyFeature = feature.includes("INCLUSE") || feature.includes("offerte");
                    return (
                        <div key={idx} className="flex items-start gap-3">
                            <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${isKeyFeature ? 'bg-naaya-green/20' : 'bg-naaya-cream'}`}>
                                <IconCheck className={`w-3 h-3 ${isKeyFeature ? 'text-naaya-green' : 'text-naaya-dark'}`} />
                            </div>
                            <span className={`text-sm ${isKeyFeature ? 'font-bold text-naaya-dark' : 'text-naaya-dark/80'}`}>
                                {feature}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Call to Action */}
            <button
                className={`w-full py-4 rounded-xl font-bold transition-all transform active:scale-95 ${buttonStyles} font-heading`}
                onClick={() => {
                    // Redirection vers la connexion/inscription avant achat
                    // On passe l'offre choisie en "state" pour pouvoir la récupérer après login
                    navigate(`/inscription?offer=${offer.id}&cycle=${billingCycle}`);
                }}
            >
                Choisir {offer.name}
            </button>

            {offer.tier === 'basic' && (
                <p className="text-center text-xs text-naaya-dark/40 mt-3">Paiement unique, sans abonnement</p>
            )}
        </div>
    );
};

export default OfferCard;
