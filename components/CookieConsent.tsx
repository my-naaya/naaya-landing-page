import React, { useState, useEffect } from 'react';

const CookieConsent: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookie-consent');
        if (!consent) {
            // Afficher la bannière après un court délai pour l'effet visuel
            const timer = setTimeout(() => setIsVisible(true), 1500);
            return () => clearTimeout(timer);
        } else if (consent === 'accepted') {
            enableGTM();
        }
    }, []);

    const enableGA4 = () => {
        const script1 = document.createElement('script');
        script1.async = true;
        script1.src = 'https://www.googletagmanager.com/gtag/js?id=G-6YMJGQ3SW8';
        document.head.appendChild(script1);

        const script2 = document.createElement('script');
        script2.innerHTML = `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-6YMJGQ3SW8');
        `;
        document.head.appendChild(script2);
    };

    const enableGTM = () => {
        (window as any).dataLayer = (window as any).dataLayer || [];
        (window as any).dataLayer.push({
            event: 'cookie_consent_accepted'
        });
        enableGA4();
    };

    const handleAccept = () => {
        localStorage.setItem('cookie-consent', 'accepted');
        setIsVisible(false);
        enableGTM();
    };

    const handleDecline = () => {
        localStorage.setItem('cookie-consent', 'declined');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 z-[100] p-4 md:p-6 animate-fade-in">
            <div className="max-w-4xl mx-auto bg-naaya-dark text-naaya-cream p-6 md:p-8 rounded-3xl shadow-2xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 backdrop-blur-xl bg-opacity-95">
                <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2">🍪 Respect de votre vie privée</h3>
                    <p className="text-sm md:text-base text-naaya-cream/80 leading-relaxed">
                        Nous utilisons des cookies pour améliorer votre expérience et analyser le trafic (Google Analytics).
                        En cliquant sur "Accepter", vous nous aidez à faire voyager les histoires de naaya encore plus loin.
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <button
                        onClick={handleDecline}
                        className="px-6 py-3 text-sm font-medium hover:text-white transition-colors"
                    >
                        Refuser
                    </button>
                    <button
                        onClick={handleAccept}
                        className="px-8 py-3 bg-naaya-terracotta hover:bg-[#c96646] text-white font-bold rounded-xl transition-all shadow-lg hover:scale-105 active:scale-95"
                    >
                        Accepter
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CookieConsent;
