"use client";

import React from 'react';

const IllusListen = () => (
    <svg viewBox="0 0 200 200" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="100" cy="100" r="90" fill="#fffce8" />
        <path d="M150 50 Q170 30 170 60" stroke="#e94e16" strokeWidth="6" strokeLinecap="round" className="animate-bounce" style={{ animationDuration: '2s' }} />
        <path d="M30 70 Q20 50 40 40" stroke="#f6deae" strokeWidth="6" strokeLinecap="round" className="animate-bounce" style={{ animationDuration: '2.5s' }} />
        <path d="M50 100 C50 60 70 40 100 40 C130 40 150 60 150 100" stroke="#1a281f" strokeWidth="12" strokeLinecap="round" />
        <rect x="35" y="90" width="30" height="50" rx="10" fill="#e94e16" stroke="#1a281f" strokeWidth="4" />
        <rect x="135" y="90" width="30" height="50" rx="10" fill="#e94e16" stroke="#1a281f" strokeWidth="4" />
        <path d="M85 130 Q100 145 115 130" stroke="#1a281f" strokeWidth="6" strokeLinecap="round" />
        <circle cx="80" cy="100" r="4" fill="#1a281f" />
        <circle cx="120" cy="100" r="4" fill="#1a281f" />
    </svg>
);

const IllusCreate = () => (
    <svg viewBox="0 0 200 200" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="100" cy="100" r="90" fill="#fffce8" />
        <path d="M40 60 L50 50 L60 60 L50 70 Z" fill="#e94e16" className="animate-pulse" />
        <path d="M160 140 L165 130 L170 140 L165 150 Z" fill="#e94e16" className="animate-pulse" style={{ animationDelay: '0.5s' }} />
        <rect x="85" y="120" width="30" height="60" fill="#1a281f" rx="4" />
        <path d="M70 60 H130 V90 C130 106.569 116.569 120 100 120 C83.4315 120 70 106.569 70 90 V60 Z" fill="#e94e16" stroke="#1a281f" strokeWidth="4" />
        <path d="M80 60 V90" stroke="#e94e16" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
        <path d="M100 60 V90" stroke="#e94e16" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
        <path d="M120 60 V90" stroke="#e94e16" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
        <path d="M60 90 C60 112 78 130 100 130 C122 130 140 112 140 90" stroke="#1a281f" strokeWidth="6" strokeLinecap="round" />
    </svg>
);

const IllusRenew = () => (
    <svg viewBox="0 0 200 200" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="100" cy="100" r="90" fill="#fffce8" />
        <path d="M50 90 C40 90 30 80 30 65 C30 50 45 40 60 45 C65 30 80 20 100 20 C125 20 145 35 145 55 C160 55 170 65 170 80 C170 95 160 105 140 105 H50" fill="#f6deae" stroke="#1a281f" strokeWidth="4" strokeLinejoin="round" />
        <path d="M100 105 V150" stroke="#e94e16" strokeWidth="8" strokeLinecap="round" />
        <path d="M85 135 L100 150 L115 135" stroke="#e94e16" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="60" y="160" width="80" height="20" rx="4" fill="#1a281f" />
    </svg>
);

const HowItWorks: React.FC = () => {
    const steps = [
        {
            num: "1",
            title: "Enregistrez & Créez",
            desc: "Enregistrez vos propres histoires avec votre voix et transformez votre enfant en héros de son propre conte audio.",
            Illustration: IllusCreate
        },
        {
            num: "2",
            title: "Écoutez sans écran",
            desc: "Des contes traditionnels et modernes du monde entier, sans ondes, adaptés à l’âge de chaque enfant.",
            Illustration: IllusListen
        },
        {
            num: "3",
            title: "Renouvelez à l'infini",
            desc: "Transférez de nouveaux contenus audio depuis notre bibliothèque sécurisée. Une boîte à histoires évolutive.",
            Illustration: IllusRenew
        }
    ];

    return (
        <section id="how-it-works" className="scroll-mt-24 py-16 md:py-32 bg-naaya-cream relative overflow-hidden">
            <div className="absolute top-20 right-0 w-64 h-64 bg-naaya-sage/30 rounded-full blur-[80px]"></div>
            <div className="absolute bottom-20 left-0 w-96 h-96 bg-naaya-terracotta/10 rounded-full blur-[80px]"></div>

            <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
                <div className="text-left md:text-center mb-12 md:mb-20">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-naaya-dark mb-4 md:mb-6 font-heading">Comment fonctionne la boîte à histoires ?</h2>
                    <p className="text-lg md:text-xl text-naaya-dark/80 max-w-3xl md:mx-auto">Un jeu d'enfant, littéralement.</p>
                </div>

                <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
                    <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-24 z-0 pointer-events-none">
                        <svg className="w-full h-full" preserveAspectRatio="none" aria-hidden="true">
                            <path d="M0,40 C100,0 200,80 300,40 S 500,0 600,40" stroke="#f6deae" strokeWidth="4" strokeDasharray="12 8" fill="none" className="w-full" />
                        </svg>
                    </div>

                    {steps.map((step, idx) => (
                        <div key={idx} className="flex flex-col items-start text-left md:items-center md:text-center group relative z-10">
                            <div className="relative mb-6 md:mb-10 w-full max-w-[280px] self-center md:mx-auto">
                                <div className="absolute -top-4 md:-top-6 -left-2 md:-left-4 w-10 h-10 md:w-14 md:h-14 bg-naaya-terracotta text-white font-bold text-lg md:text-2xl rounded-full flex items-center justify-center border-4 border-naaya-cream shadow-lg z-20 transform group-hover:scale-110 transition-transform duration-300 font-heading">
                                    {step.num}
                                </div>

                                <div className="relative overflow-hidden rounded-[2rem] border-4 border-white shadow-xl group-hover:shadow-2xl group-hover:-translate-y-2 transition-all duration-300 bg-white aspect-square rotate-1 group-hover:rotate-0 p-6 md:p-8 flex items-center justify-center">
                                    <div className="w-full h-full transform transition-transform duration-500 group-hover:scale-105">
                                        <step.Illustration />
                                    </div>
                                </div>
                            </div>

                            <h3 className="text-xl md:text-2xl font-bold text-naaya-dark mb-2 md:mb-3 px-2 self-start md:self-center font-heading">{step.title}</h3>
                            <p className="text-naaya-dark/70 text-base md:text-lg leading-relaxed px-2 md:px-4 self-start md:self-center">{step.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;
