"use client";

import React from 'react';
import { MicrophoneStageIcon, HeadphonesIcon, CloudArrowDownIcon } from './Icons';

const IllusListen = () => (
    <div className="w-full h-full flex items-center justify-center bg-naaya-cyan-100 rounded-full">
        <HeadphonesIcon size={72} color="#0d7396" />
    </div>
);

const IllusCreate = () => (
    <div className="w-full h-full flex items-center justify-center bg-naaya-coral-100 rounded-full">
        <MicrophoneStageIcon size={72} color="#e96652" />
    </div>
);

const IllusRenew = () => (
    <div className="w-full h-full flex items-center justify-center bg-naaya-emerald-100 rounded-full">
        <CloudArrowDownIcon size={72} color="#2d6831" />
    </div>
);

const HowItWorks: React.FC = () => {
    const steps = [
        {
            num: "1",
            title: "Enregistrez & créez",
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
            <div className="absolute top-20 right-0 w-64 h-64 bg-naaya-yellow/40 rounded-full blur-[80px]"></div>
            <div className="absolute bottom-20 left-0 w-96 h-96 bg-naaya-coral-200/25 rounded-full blur-[80px]"></div>

            <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
                <div className="text-left md:text-center mb-12 md:mb-20">
                    <h2 className="text-[clamp(1.75rem,5vw,3rem)] font-extrabold text-naaya-dark mb-4 md:mb-6 font-heading leading-tight">Comment fonctionne la boîte à histoires ?</h2>
                    <p className="text-base sm:text-lg md:text-xl text-naaya-dark/80 max-w-3xl md:mx-auto">Un jeu d'enfant, littéralement.</p>
                </div>

                <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
                    <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-24 z-0 pointer-events-none">
                        <svg className="w-full h-full" preserveAspectRatio="none" aria-hidden="true">
                            <path d="M0,40 C100,0 200,80 300,40 S 500,0 600,40" stroke="#fbe09f" strokeWidth="4" strokeDasharray="12 8" fill="none" className="w-full" />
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
