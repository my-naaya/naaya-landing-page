"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from "@/components/ui/HandDrawnPillOutline";
import {
    CheckCircle2,
    Send,
    Loader2,
    Building,
    Mail,
    Phone,
    User,
    MapPin,
    Package
} from "lucide-react";

const STRUCTURE_TYPES = [
    { id: "creche", label: "Crèche / Micro-crèche / RPE" },
    { id: "ecole", label: "École maternelle (cycle 1)" },
    { id: "mediatheque", label: "Médiathèque / Bibliothèque" },
    { id: "sante_transport", label: "Santé / Transport / Lieu d'attente" },
    { id: "autre", label: "Autre collectivité / Entreprise" },
];

const QUANTITY_RANGES = [
    { id: "1-3", label: "1 à 3 boîtes", badge: "Découverte" },
    { id: "4-10", label: "4 à 10 boîtes", badge: "-10% remisé" },
    { id: "11-30", label: "11 à 30 boîtes", badge: "-15% & pack multi-câbles" },
    { id: "30+", label: "Plus de 30 boîtes", badge: "Grand compte / sur-mesure" },
];

export default function DevisForm() {
    const [structureType, setStructureType] = useState(STRUCTURE_TYPES[0].id);
    const [quantityRange, setQuantityRange] = useState(QUANTITY_RANGES[1].id);
    const [structureName, setStructureName] = useState("");
    const [contactName, setContactName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [postalCode, setPostalCode] = useState("");
    const [city, setCity] = useState("");
    const [message, setMessage] = useState("");
    const [honeypot, setHoneypot] = useState("");

    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!structureName.trim() || !contactName.trim() || !email.trim() || !phone.trim()) {
            toast.error("Veuillez renseigner tous les champs obligatoires marqués d'un *.");
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch("/api/b2b-lead", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    structureType,
                    quantityRange,
                    structureName: structureName.trim(),
                    contactName: contactName.trim(),
                    email: email.trim(),
                    phone: phone.trim(),
                    postalCode: postalCode.trim(),
                    city: city.trim(),
                    message: message.trim(),
                    honeypot,
                }),
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.error || "Erreur lors de l'envoi de la demande.");
            }

            setIsSuccess(true);
            toast.success("Demande de devis enregistrée avec succès !");
        } catch (err: any) {
            toast.error(err.message || "Impossible d'envoyer votre demande actuellement.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="text-center py-12 px-6 bg-naaya-cream/60 rounded-3xl border border-naaya-green/20">
                <div className="w-16 h-16 bg-naaya-green/10 text-naaya-green rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="font-heading font-bold text-2xl text-naaya-dark mb-2">
                    Demande de devis transmise avec succès !
                </h3>
                <p className="text-stone-600 max-w-lg mx-auto text-sm sm:text-base leading-relaxed mb-6">
                    Merci <strong>{contactName}</strong>. Notre équipe dédiée aux collectivités prépare votre devis personnalisé pour <strong>{structureName}</strong> et vous contactera sous <strong>24h ouvrées</strong>.
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-stone-200 text-xs text-stone-700">
                    <span>Un email récapitulatif a été adressé à <strong>{email}</strong></span>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8 font-sans">
            
            {/* Champ Honeypot invisible anti-spam */}
            <input
                type="text"
                name="honeypot"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ display: "none" }}
                tabIndex={-1}
                autoComplete="off"
            />

            {/* 1. Type d'établissement */}
            <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-3 font-body">
                    1. Votre type d&apos;établissement <span className="text-naaya-terracotta">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {STRUCTURE_TYPES.map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setStructureType(t.id)}
                            className={`px-4 py-3 rounded-2xl text-left text-xs sm:text-sm font-semibold transition-all border cursor-pointer ${
                                structureType === t.id
                                    ? "bg-naaya-terracotta text-white border-naaya-terracotta shadow-sm"
                                    : "bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200"
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* 2. Volume de boîtes souhaité */}
            <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-3 font-body flex items-center justify-between">
                    <span>2. Volume de conteuses estimé <span className="text-naaya-terracotta">*</span></span>
                    <span className="text-naaya-terracotta font-normal lowercase text-[11px]">Remises dégressives</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {QUANTITY_RANGES.map((q) => (
                        <button
                            key={q.id}
                            type="button"
                            onClick={() => setQuantityRange(q.id)}
                            className={`p-4 rounded-2xl text-left transition-all border flex flex-col justify-between cursor-pointer ${
                                quantityRange === q.id
                                    ? "bg-naaya-dark text-white border-naaya-dark shadow-sm"
                                    : "bg-stone-50 hover:bg-stone-100 text-stone-800 border-stone-200"
                            }`}
                        >
                            <span className="font-body font-bold text-sm">{q.label}</span>
                            <span className={`text-[11px] mt-1 font-semibold ${quantityRange === q.id ? "text-naaya-yellow" : "text-naaya-terracotta"}`}>
                                {q.badge}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* 3. Coordonnées de l'établissement */}
            <div className="pt-4 border-t border-stone-100">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-4 font-body">
                    3. Informations sur votre structure
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Nom de la structure */}
                    <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Nom de l&apos;établissement <span className="text-naaya-terracotta">*</span>
                        </label>
                        <div className="relative">
                            <Building className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                required
                                placeholder="Ex: Crèche Les Petits Mousses"
                                value={structureName}
                                onChange={(e) => setStructureName(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/30 focus:border-naaya-terracotta transition-all"
                            />
                        </div>
                    </div>

                    {/* Nom du contact */}
                    <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Nom &amp; prénom du référent <span className="text-naaya-terracotta">*</span>
                        </label>
                        <div className="relative">
                            <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                required
                                placeholder="Ex: Sophie Martin (Directrice)"
                                value={contactName}
                                onChange={(e) => setContactName(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/30 focus:border-naaya-terracotta transition-all"
                            />
                        </div>
                    </div>

                    {/* Email professionnel */}
                    <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Email professionnel <span className="text-naaya-terracotta">*</span>
                        </label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="email"
                                required
                                placeholder="direction@creche-petitsmousses.fr"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/30 focus:border-naaya-terracotta transition-all"
                            />
                        </div>
                    </div>

                    {/* Téléphone */}
                    <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Téléphone de contact <span className="text-naaya-terracotta">*</span>
                        </label>
                        <div className="relative">
                            <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="tel"
                                required
                                placeholder="03 22 00 11 22"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/30 focus:border-naaya-terracotta transition-all"
                            />
                        </div>
                    </div>

                    {/* Code Postal */}
                    <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Code postal
                        </label>
                        <div className="relative">
                            <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Ex: 80000"
                                value={postalCode}
                                onChange={(e) => setPostalCode(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/30 focus:border-naaya-terracotta transition-all"
                            />
                        </div>
                    </div>

                    {/* Ville */}
                    <div>
                        <label className="block text-xs font-semibold text-stone-600 mb-1">
                            Ville
                        </label>
                        <input
                            type="text"
                            placeholder="Ex: Amiens"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/30 focus:border-naaya-terracotta transition-all"
                        />
                    </div>
                </div>

                {/* Message optionnel */}
                <div className="mt-4">
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Précisions sur votre projet (optionnel)
                    </label>
                    <textarea
                        rows={3}
                        placeholder="Ex: Projet d'éveil au langage pour la rentrée de septembre, besoin de packs multi-chargeurs, livraison échelonnée..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/30 focus:border-naaya-terracotta transition-all resize-none"
                    />
                </div>
            </div>

            {/* Bouton de soumission */}
            <div className="pt-2 text-center sm:text-right">
                <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full sm:w-auto ${HAND_DRAWN_CTA_BASE} gap-2.5 px-8 py-4 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-body font-bold text-base disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`}
                >
                    <HandDrawnPillOutline />
                    <span className="relative z-10 flex items-center justify-center gap-2.5">
                        {isLoading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Transmission de votre devis...</span>
                            </>
                        ) : (
                            <>
                                <span>Recevoir mon devis officiel (24h)</span>
                                <Send className="w-4 h-4" />
                            </>
                        )}
                    </span>
                </button>
            </div>

        </form>
    );
}
