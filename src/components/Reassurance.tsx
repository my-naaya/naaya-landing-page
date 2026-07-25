"use client";

import React from 'react';
import { IconEcoLeaf, IconWifiOff, IconMontessori } from './Icons';

const Reassurance: React.FC = () => {
    return (
        <section className="py-12 md:py-20 bg-naaya-cream border-t border-naaya-dark/5">
            <div className="max-w-6xl mx-auto px-4 md:px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">

                    {/* Eco-conçu */}
                    <div className="flex flex-col items-start text-left p-6 md:p-8 rounded-3xl bg-white border border-naaya-dark/5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-naaya-green/10 flex items-center justify-center mb-4 md:mb-6 text-naaya-green">
                            <IconEcoLeaf className="w-6 h-6 md:w-8 md:h-8" />
                        </div>
                        <h3 className="text-lg md:text-xl font-bold text-naaya-dark mb-2 md:mb-3">Eco-conçu</h3>
                        <p className="text-naaya-dark/70 text-base md:text-lg leading-relaxed max-w-xs">
                            Matériaux biosourcés et plastiques recyclés, sélectionnés pour leur faible impact environnemental. Une démarche responsable de A à Z.
                        </p>
                    </div>

                    {/* Sans ondes */}
                    <div className="flex flex-col items-start text-left p-6 md:p-8 rounded-3xl bg-white border border-naaya-dark/5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-naaya-terracotta/10 flex items-center justify-center mb-4 md:mb-6 text-naaya-terracotta">
                            <IconWifiOff className="w-6 h-6 md:w-8 md:h-8" />
                        </div>
                        <h3 className="text-lg md:text-xl font-bold text-naaya-dark mb-2 md:mb-3">Sans ondes</h3>
                        <p className="text-naaya-dark/70 text-base md:text-lg leading-relaxed max-w-xs">
                            Pas de Wi-Fi, pas de Bluetooth, pas de lumière bleue hypnotisante. Juste le son pur et la sécurité pour le cerveau de vos enfants.
                        </p>
                    </div>

                    {/* Montessori */}
                    <div className="flex flex-col items-start text-left p-6 md:p-8 rounded-3xl bg-white border border-naaya-dark/5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-naaya-sage/30 flex items-center justify-center mb-4 md:mb-6 text-naaya-dark">
                            <IconMontessori className="w-6 h-6 md:w-8 md:h-8" />
                        </div>
                        <h3 className="text-lg md:text-xl font-bold text-naaya-dark mb-2 md:mb-3">Montessori friendly</h3>
                        <p className="text-naaya-dark/70 text-base md:text-lg leading-relaxed max-w-xs">
                            Une interface intuitive conçue pour favoriser l'autonomie et la manipulation par les tout-petits.
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default Reassurance;
