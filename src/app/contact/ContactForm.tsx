"use client";

import React, { useState } from 'react';

export default function ContactForm() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            subject: formData.get('subject'),
            message: formData.get('message'),
        };

        try {
            const response = await fetch('https://sendcontactemail-lstjjnj7fq-ew.a.run.app', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Succès : Afficher la modal et réinitialiser le formulaire
                (e.target as HTMLFormElement).reset();
                setIsModalOpen(true);
            } else {
                setError(result.error || "Une erreur est survenue lors de l'envoi.");
            }
        } catch (err) {
            console.error("Détail de l'échec réseau:", err);
            setError("Impossible de joindre le serveur. Veuillez réessayer plus tard.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="lg:w-7/12 p-8 lg:p-12 bg-white relative">
            <h2 className="text-2xl font-bold mb-6 text-naaya-text font-heading text-left md:text-center">Envoyez-nous un message</h2>
            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100 flex items-center gap-2">
                    <span className="material-symbols-outlined">error</span>
                    {error}
                </div>
            )}
            <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-naaya-text" htmlFor="name">Nom complet</label>
                        <input
                            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-400 bg-gray-50 text-naaya-text disabled:opacity-50"
                            id="name"
                            name="name"
                            placeholder="Ex: Marie Dupont"
                            type="text"
                            required
                            disabled={isLoading}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-naaya-text" htmlFor="email">Email</label>
                        <input
                            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-400 bg-gray-50 text-naaya-text disabled:opacity-50"
                            id="email"
                            name="email"
                            placeholder="marie@exemple.com"
                            type="email"
                            required
                            disabled={isLoading}
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-bold text-naaya-text" htmlFor="subject">Sujet</label>
                    <div className="relative">
                        <select
                            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all bg-gray-50 appearance-none text-naaya-text disabled:opacity-50"
                            id="subject"
                            name="subject"
                            defaultValue=""
                            required
                            disabled={isLoading}
                        >
                            <option disabled value="">De quoi s'agit-il ?</option>
                            <option value="commande">Une question sur ma commande</option>
                            <option value="produit">Conseil produit</option>
                            <option value="presse">Presse & Partenariats</option>
                            <option value="autre">Autre chose</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-400">
                            <span className="material-symbols-outlined">expand_more</span>
                        </div>
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-bold text-naaya-text" htmlFor="message">Message</label>
                    <textarea
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-400 bg-gray-50 resize-none text-naaya-text disabled:opacity-50"
                        id="message"
                        name="message"
                        placeholder="Dites-nous tout..."
                        rows={5}
                        required
                        disabled={isLoading}
                    ></textarea>
                </div>
                <div className="pt-2 flex justify-start md:justify-center">
                    <button
                        className="group w-full md:w-auto bg-primary text-white font-bold py-3.5 px-8 rounded-xl shadow-md hover:shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        type="submit"
                        disabled={isLoading}
                    >
                        <span>{isLoading ? "Envoi en cours..." : "Envoyer mon message"}</span>
                        {!isLoading && <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">send</span>}
                        {isLoading && <span className="material-symbols-outlined animate-spin">autorenew</span>}
                    </button>
                </div>
            </form>

            {/* Modal / Pop-up */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Overlay semi-transparent */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsModalOpen(false)}
                    ></div>

                    {/* Pop-up Container */}
                    <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center animate-in fade-in duration-300">
                        {/* Bouton Fermer */}
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <span className="material-symbols-outlined">close</span>
                        </button>

                        {/* Contenu */}
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                            <span className="material-symbols-outlined text-4xl">check_circle</span>
                        </div>
                        <h3 className="text-2xl font-bold font-heading text-naaya-text mb-4">
                            C'est dans la boîte !
                        </h3>
                        <p className="text-naaya-text/80 leading-relaxed font-medium">
                            Votre message a bien pris son envol. Notre équipe de conteurs s'occupe de tout.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
