import React from 'react';
import logoHup from '@/assets/logos/hup.webp';
import logoInnova from '@/assets/logos/innova.webp';
import logoAgefiph from '@/assets/logos/agefiph.webp';
import logoPlastium from '@/assets/logos/plastium.webp';
import logoBpi from '@/assets/logos/bpi.webp';
import logoCci from '@/assets/logos/cci.webp';
import logoAmiens from '@/assets/logos/amiens.webp';
import logoFranceActive from '@/assets/logos/france-active.webp';
import logoHdfid from '@/assets/logos/hdfid.webp';
import logoBge from '@/assets/logos/bge.webp';

const partners = [
    { name: "H'up", logo: logoHup },
    { name: "Innova", logo: logoInnova },
    { name: "AGEFIPH", logo: logoAgefiph },
    { name: "Plastium", logo: logoPlastium },
    { name: "BPI France", logo: logoBpi },
    { name: "CCI Amiens-Picardie", logo: logoCci },
    { name: "Amiens Métropole", logo: logoAmiens },
    { name: "France Active", logo: logoFranceActive },
    { name: "HDFID", logo: logoHdfid },
    { name: "BGE", logo: logoBge },
];

const Partners: React.FC = () => {
    return (
        <section className="py-12 bg-white border-b border-naaya-dark/5 overflow-hidden">
            <style>{`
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
                    {/* Double boucle pour l'effet infini */}
                    {[...partners, ...partners].map((partner, idx) => (
                        <div
                            key={idx}
                            className="flex items-center justify-center mx-8 md:mx-12 opacity-80 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
                        >
                            <img
                                src={partner.logo}
                                alt={`Partenaire ${partner.name}`}
                                className="max-h-16 w-auto object-contain"
                                loading="lazy"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Partners;
