import React from 'react';
import { useNavigate, Link } from 'react-router-dom';

const PurchaseSuccessPage: React.FC = () => {
    const navigate = useNavigate();

    React.useEffect(() => {
        (window as any).dataLayer = (window as any).dataLayer || [];
        (window as any).dataLayer.push({
            event: 'purchase_success_view'
        });
    }, []);

    return (
        <div className="min-h-screen bg-naaya-cream flex items-center justify-center px-4 py-12">
            <div className="bg-white max-w-lg w-full p-8 md:p-12 rounded-3xl shadow-xl text-center relative overflow-hidden">

                {/* Confettis décoratifs (emoji background simple) */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-naaya-terracotta via-yellow-400 to-naaya-green"></div>

                <div className="mb-8 flex justify-center">
                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
                        <svg className="w-12 h-12 text-naaya-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>
                </div>

                <h1 className="text-3xl font-bold text-naaya-dark font-sans mb-4 whitespace-normal md:whitespace-nowrap">
                    Merci pour votre commande&nbsp;!
                </h1>

                <p className="text-naaya-dark/70 mb-8 text-lg">
                    Votre aventure naaya commence maintenant. Un email de confirmation vient de vous être envoyé.
                </p>

                {/* Résumé carte/ticket visuel */}
                <div className="bg-naaya-cream/20 rounded-xl p-6 mb-8 border border-dashed border-naaya-dark/20">
                    <p className="text-sm font-bold text-naaya-dark mb-1">COMMANDE CONFIRMÉE</p>
                    <p className="text-xs text-naaya-dark/50">Nous préparons votre colis avec soin.</p>
                </div>

                <div className="space-y-4">
                    <button
                        onClick={() => navigate('/compte/commandes')}
                        className="w-full bg-naaya-dark text-white py-4 rounded-xl font-bold hover:bg-black transition-colors shadow-lg"
                    >
                        Suivre ma commande
                    </button>

                    <Link to="/" className="block text-sm text-naaya-dark/60 hover:text-naaya-terracotta transition-colors">
                        Retour à l'accueil
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PurchaseSuccessPage;
