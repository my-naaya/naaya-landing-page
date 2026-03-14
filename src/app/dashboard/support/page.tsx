"use client";

import React, { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import FAQAccordion from '@/components/dashboard/FAQAccordion';
import Link from 'next/link';

export default function SupportPage() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex flex-1 bg-[#fdfdfd] text-[#1a281f] min-h-screen">
            {/* Sidebar Reused */}
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Main Content Area */}
            <main className="flex-1 transition-all duration-300 bg-[#fdfdfd] flex justify-center">
                <div className="w-full max-w-[72rem] mx-auto px-6 py-8">

                    {/* Mobile Header */}
                    <div className="md:hidden flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2">
                            <div className="bg-primary size-8 rounded-full flex items-center justify-center">
                                <span className="material-symbols-outlined text-white text-sm">auto_stories</span>
                            </div>
                            <h1 className="text-lg font-bold font-quicksand">naaya</h1>
                        </div>
                        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-naaya-dark">
                            <span className="material-symbols-outlined text-3xl">menu</span>
                        </button>
                    </div>

                    {/* Header Section */}
                    <div className="flex flex-col items-start md:items-center text-left md:text-center mb-10 w-full">
                        <h2 className="text-3xl md:text-4xl font-bold text-[#1a281f] tracking-tight font-quicksand">aide & support</h2>
                        <p className="text-[#1a281f]/60 font-medium mt-2 max-w-2xl">
                            Besoin d'aide ? Retrouvez ici les réponses à vos questions et les ressources pour profiter au mieux de votre expérience naaya.
                        </p>
                    </div>

                    {/* Content */}
                    <div className="flex flex-col items-start md:items-center w-full max-w-3xl mx-auto gap-8">

                        {/* FAQ */}
                        <div className="w-full flex flex-col items-start md:items-center space-y-8">
                            <div>
                                <h3 className="text-xl font-bold text-naaya-dark mb-4 flex justify-start md:justify-center items-center gap-2 font-quicksand w-full">
                                    <span className="material-symbols-outlined text-primary">live_help</span>
                                    questions fréquentes
                                </h3>
                                <FAQAccordion />
                            </div>

                            {/* Contact Section */}
                            <div className="bg-white rounded-xl p-8 border border-black/5 shadow-sm text-left md:text-center flex flex-col items-start md:items-center gap-6 w-full">
                                <div>
                                    <h3 className="text-xl font-bold text-naaya-dark mb-2 font-quicksand">encore une question ?</h3>
                                    <p className="text-naaya-dark/70 text-sm">
                                        Notre équipe support est là pour vous aider du lundi au vendredi.
                                    </p>
                                </div>
                                <a
                                    href="mailto:contact@my-naaya.com?subject=Demande%20de%20support%20Client&body=Bonjour%20l'%C3%A9quipe%20naaya,"
                                    className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold py-3 px-6 rounded-full shadow-lg shadow-primary/20 transition-all transform hover:scale-105 active:scale-95 whitespace-nowrap"
                                >
                                    <span className="material-symbols-outlined">mail</span>
                                    Contacter le support
                                </a>
                            </div>
                        </div>

                        {/* Resources */}
                        <div className="w-full flex flex-col items-start md:items-center space-y-6">
                            <h3 className="text-xl font-bold text-naaya-dark mb-4 flex justify-start md:justify-center items-center gap-2 font-quicksand w-full">
                                <span className="material-symbols-outlined text-primary">menu_book</span>
                                ressources utiles
                            </h3>

                            {/* Resource Card: Guide PDF */}
                            <a href="#" className="block group w-full max-w-md">
                                <div className="bg-white p-5 rounded-xl border border-black/5 hover:border-primary/30 hover:shadow-md transition-all duration-300 flex flex-col items-start md:items-center text-left md:text-center gap-4">
                                    <div className="bg-red-50 text-red-500 p-3 rounded-lg group-hover:bg-red-100 transition-colors">
                                        <span className="material-symbols-outlined text-3xl">picture_as_pdf</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-naaya-dark group-hover:text-primary transition-colors">Guide d'utilisation</h4>
                                        <p className="text-xs text-naaya-dark/60 mt-1">Téléchargez le manuel complet de votre Boîte à Histoires (PDF).</p>
                                    </div>
                                </div>
                            </a>

                            {/* Resource Card: Youtube */}
                            <a href="#" className="block group w-full max-w-md">
                                <div className="bg-white p-5 rounded-xl border border-black/5 hover:border-primary/30 hover:shadow-md transition-all duration-300 flex flex-col items-start md:items-center text-left md:text-center gap-4">
                                    <div className="bg-red-50 text-red-600 p-3 rounded-lg group-hover:bg-red-100 transition-colors">
                                        <span className="material-symbols-outlined text-3xl">play_circle</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-naaya-dark group-hover:text-primary transition-colors">Tutoriels vidéo</h4>
                                        <p className="text-xs text-naaya-dark/60 mt-1">Découvrez comment utiliser naaya en vidéo sur notre chaîne YouTube.</p>
                                    </div>
                                </div>
                            </a>
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
}
