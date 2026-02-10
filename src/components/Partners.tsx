"use client";

import React from 'react';
import Image from 'next/image';

const partners = [
    { name: "H'up", logo: "/assets/logos/hup.webp" },
    { name: "Innova", logo: "/assets/logos/innova.webp" },
    { name: "AGEFIPH", logo: "/assets/logos/agefiph.webp" },
    { name: "Plastium", logo: "/assets/logos/plastium.webp" },
    { name: "BPI France", logo: "/assets/logos/bpi.webp" },
    { name: "CCI Amiens-Picardie", logo: "/assets/logos/cci.webp" },
    { name: "Amiens Métropole", logo: "/assets/logos/amiens.webp" },
    { name: "France Active", logo: "/assets/logos/france-active.webp" },
    { name: "HDFID", logo: "/assets/logos/hdfid.webp" },
    { name: "BGE", logo: "/assets/logos/bge.webp" },
];

const Partners: React.FC = () => {
    return (
        <section className="py-12 bg-white border-b border-naaya-dark/5 overflow-hidden">
            <style jsx>{`
                @keyframes scroll {
                  0% { transform: translateX(0); }
                  100% { transform: translateX(-50%); }
                }
                .animate-scroll {
                  animation: scroll 40s linear infinite;
                  width: max-content;
                }
                .animate-scroll:hover {
                  animation-play-state: paused;
                }
            `}</style>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10 text-center">
                <h2 className="text-xl md:text-2xl font-bold text-naaya-dark">
                    naaya est soutenue et accompagnée
                </h2>
            </div>

            <div className="relative w-full">
                <div className="absolute left-0 top-0 bottom-0 w-20 md:w-32 bg-gradient-to-r from-white to-transparent z-10"></div>
                <div className="absolute right-0 top-0 bottom-0 w-20 md:w-32 bg-gradient-to-l from-white to-transparent z-10"></div>

                <div className="flex animate-scroll hover:cursor-grab active:cursor-grabbing">
                    {[...partners, ...partners].map((partner, idx) => (
                        <div
                            key={idx}
                            className="flex items-center justify-center mx-8 md:mx-12 opacity-80 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
                        >
                            <div className="relative h-12 w-24 md:h-16 md:w-32">
                                <Image
                                    src={partner.logo}
                                    alt={`Partenaire ${partner.name}`}
                                    fill
                                    className="object-contain"
                                    loading="lazy"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Partners;
