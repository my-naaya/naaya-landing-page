"use client";

import React, { useState } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import FAQAccordion from '@/components/dashboard/FAQAccordion';
import Link from 'next/link';
import { BookOpen, Menu, MessageCircleQuestion, Mail, BookOpenText, FileText, PlayCircle } from 'lucide-react';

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
                                <BookOpen className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-lg font-bold font-quicksand text-naaya-dark">naaya</span>
                        </div>
                        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-naaya-dark">
                            <Menu className="w-7 h-7" />
                        </button>
                    </div>

                    {/* Header Section */}
                    <div className="flex flex-col items-start md:items-center text-left md:text-center mb-10 w-full">
                        <h1 className="text-3xl md:text-4xl font-extrabold text-naaya-dark tracking-tight font-quicksand">Aide & support</h1>
                        <p className="text-naaya-dark/70 font-medium mt-2 max-w-2xl">
                            Besoin d'aide ? Retrouvez ici les réponses à vos questions et les ressources pour profiter au mieux de votre expérience naaya.
                        </p>
                    </div>

                    {/* Content */}
                    <div className="flex flex-col items-start md:items-center w-full max-w-3xl mx-auto gap-8">

                        {/* FAQ */}
                        <div className="w-full flex flex-col items-start md:items-center space-y-8">
                            <div>
                                <h2 className="text-xl md:text-2xl font-bold text-naaya-dark mb-4 flex justify-start md:justify-center items-center gap-2 font-quicksand w-full">
                                    <MessageCircleQuestion className="w-6 h-6 text-primary" />
                                    Questions fréquentes
                                </h2>
                                <FAQAccordion />
                            </div>

                            {/* Contact Section */}
                            <div className="bg-white rounded-xl p-8 border border-black/5 shadow-sm text-left md:text-center flex flex-col items-start md:items-center gap-6 w-full">
                                <div>
                                    <h2 className="text-xl md:text-2xl font-bold text-naaya-dark mb-2 font-quicksand">Encore une question ?</h2>
                                    <p className="text-naaya-dark/70 text-sm">
                                        Notre équipe support est là pour vous aider du lundi au vendredi.
                                    </p>
                                </div>
                                <a
                                    href="mailto:contact@my-naaya.com?subject=Demande%20de%20support%20Client&body=Bonjour%20l'%C3%A9quipe%20naaya,"
                                    className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold py-3 px-6 rounded-full shadow-lg shadow-primary/20 transition-all transform hover:scale-105 active:scale-95 whitespace-nowrap"
                                >
                                    <Mail className="w-6 h-6" />
                                    Contacter le support
                                </a>
                            </div>
                        </div>

                        {/* Resources */}
                        <div className="w-full flex flex-col items-start md:items-center space-y-6">
                            <h2 className="text-xl md:text-2xl font-bold text-naaya-dark mb-4 flex justify-start md:justify-center items-center gap-2 font-quicksand w-full">
                                <BookOpenText className="w-6 h-6 text-primary" />
                                Ressources utiles
                            </h2>

                            {/* Resource Card: Guide PDF */}
                            <a href="#" className="block group w-full max-w-md">
                                <div className="bg-white p-5 rounded-xl border border-black/5 hover:border-primary/30 hover:shadow-md transition-all duration-300 flex flex-col items-start md:items-center text-left md:text-center gap-4">
                                    <div className="bg-red-50 text-red-500 p-3 rounded-lg group-hover:bg-red-100 transition-colors">
                                        <FileText className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h3 className="text-base md:text-lg font-bold text-naaya-dark group-hover:text-primary transition-colors">Guide d'utilisation</h3>
                                        <p className="text-xs text-naaya-dark/60 mt-1">Téléchargez le manuel complet de votre Boîte à Histoires (PDF).</p>
                                    </div>
                                </div>
                            </a>

                            {/* Resource Card: Youtube */}
                            <a href="#" className="block group w-full max-w-md">
                                <div className="bg-white p-5 rounded-xl border border-black/5 hover:border-primary/30 hover:shadow-md transition-all duration-300 flex flex-col items-start md:items-center text-left md:text-center gap-4">
                                    <div className="bg-red-50 text-red-600 p-3 rounded-lg group-hover:bg-red-100 transition-colors">
                                        <PlayCircle className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h3 className="text-base md:text-lg font-bold text-naaya-dark group-hover:text-primary transition-colors">Tutoriels vidéo</h3>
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
