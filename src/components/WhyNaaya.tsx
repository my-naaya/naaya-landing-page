"use client";

import React from 'react';
import { IconWifiOff, PipeWrenchIcon, GlobeHemisphereWestIcon } from './Icons';

const WhyNaaya: React.FC = () => {
    const features = [
        {
            icon: <IconWifiOff className="w-8 h-8 text-white" aria-hidden="true" />,
            title: "100% déconnecté",
            desc: "Une conteuse sans onde et sans écran. Un cocon sécurisé où l'imagination de l'enfant est la seule limite.",
            color: "bg-naaya-coral-500",
            rotate: "-rotate-1"
        },
        {
            icon: <PipeWrenchIcon size={32} className="text-white" aria-hidden="true" />,
            title: "Durable & réparable",
            desc: "Conçue pour se transmettre entre frères et sœurs. Matériaux nobles, coque démontable et réparable à l'infini.",
            color: "bg-naaya-blue-500",
            rotate: "rotate-2"
        },
        {
            icon: <GlobeHemisphereWestIcon size={32} className="text-white" aria-hidden="true" />,
            title: "Ouverture au monde",
            desc: "Des histoires audio authentiques pour éveiller la curiosité et célébrer nos différences culturelles.",
            color: "bg-naaya-emerald-500",
            rotate: "-rotate-1"
        }
    ];

    return (
        <section className="py-16 md:py-24 bg-naaya-cream relative">
            <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
                <div className="text-left md:text-center mb-10 md:mb-16">
                    <h2 className="text-3xl md:text-5xl font-extrabold text-naaya-dark mb-4 md:mb-6">
                        Pourquoi choisir <span className="text-naaya-terracotta underline decoration-naaya-yellow underline-offset-4 decoration-4">naaya</span> ?
                    </h2>
                    <p className="text-lg md:text-xl text-naaya-dark/80 max-w-2xl md:mx-auto font-medium leading-relaxed">
                        Plus qu'un simple jouet, naaya est un compagnon d'éveil intelligent conçu avec amour pour le bien-être des enfants.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                    {features.map((feature, idx) => (
                        <div
                            key={idx}
                            className={`group relative p-6 md:p-8 rounded-[2rem] bg-white border-4 border-naaya-cream shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] hover:-translate-y-2 ${feature.rotate}`}
                        >
                            {/* Card Decoration */}
                            <div className="absolute top-4 right-4 w-4 h-4 rounded-full bg-naaya-cream"></div>

                            <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl ${feature.color} flex items-center justify-center mb-4 md:mb-6 shadow-md transform -rotate-3 group-hover:rotate-0 transition-transform duration-300`}>
                                {feature.icon}
                            </div>

                            <h3 className="text-xl md:text-2xl font-bold text-naaya-dark mb-2 md:mb-4">{feature.title}</h3>
                            <p className="text-naaya-dark/70">
                                {feature.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default WhyNaaya;
