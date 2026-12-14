import React from "react";
import type { Metadata } from "next";
import DevisForm from "./DevisForm";
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from "@/components/ui/HandDrawnPillOutline";
import {
    ShieldCheck,
    BookOpen,
    BatteryCharging,
    Building2,
    CheckCircle2,
    Sparkles,
    Users,
    School,
    Library,
    HeartHandshake,
    FileText,
    ArrowDown
} from "lucide-react";

export const metadata: Metadata = {
    title: "naaya pour les professionnels | Crèches, écoles & collectivités",
    description: "La boîte à histoires sans écran et éco-conçue pour l'éveil culturel et l'autonomie dans vos structures d'accueil. Devis sous 24h et accompagnement sur-mesure.",
    alternates: {
        canonical: "https://my-naaya.com/professionnels/",
    },
    openGraph: {
        title: "naaya pour les professionnels | Crèches, écoles & collectivités",
        description: "La boîte à histoires sans écran et éco-conçue pour l'éveil culturel et l'autonomie dans vos structures d'accueil.",
        url: "https://my-naaya.com/professionnels/",
        siteName: "naaya",
        locale: "fr_FR",
        type: "website",
    },
};

const PILIERS = [
    {
        icon: ShieldCheck,
        title: "Conformité & sécurité totale",
        desc: "Certifiée norme jouet européenne (CE / EN 71). Zéro onde en diffusion, matériaux sains, lavables et conçus pour résister aux chutes répétées.",
    },
    {
        icon: BookOpen,
        title: "Pédagogie & inclusion (cycle 1)",
        desc: "Développe l'écoute active, le vocabulaire et l'éveil aux sonorités du monde. Outil idéal pour les ateliers de langage et les enfants allophones.",
    },
    {
        icon: BatteryCharging,
        title: "Matériel collectif & flotte",
        desc: "10 heures d'autonomie, recharge USB-C, options de packs multi-chargeurs. Utilisation intuitive par les enfants en toute autonomie dès 3 ans.",
    },
    {
        icon: Building2,
        title: "Accompagnement dédié",
        desc: "Étude de vos besoins, devis officiel remis sous 24h ouvrées, facturation claire et tarifs dégressifs par volume.",
    },
];

const CAS_USAGE = [
    {
        icon: Users,
        title: "Crèches & micro-crèches",
        subtitle: "Rituels calmes & temps calme",
        desc: "Facilite l'endormissement et apaise les tout-petits avec des berceuses et contes doux, sans aucune lumière bleue perturbatrice.",
    },
    {
        icon: School,
        title: "Écoles maternelles",
        subtitle: "Ateliers de langage (cycle 1)",
        desc: "Permet aux enseignants d'animer des groupes autonomes de compréhension orale, d'imagination et de découverte interculturelle.",
    },
    {
        icon: Library,
        title: "Médiathèques & réseaux",
        subtitle: "Espace d'écoute immersif",
        desc: "Proposez un point audio en libre accès pour valoriser votre fond jeunesse et faire voyager les jeunes lecteurs de façon ludique.",
    },
    {
        icon: HeartHandshake,
        title: "Santé, gares & transports",
        subtitle: "Déstresser les temps d'attente",
        desc: "Occupe sainement les enfants dans les salles d'attente hospitalières ou les salons voyageurs, réduisant l'anxiété par le pouvoir des contes.",
    },
];

export default function ProfessionnelsPage() {
    return (
        <div className="bg-naaya-cream min-h-screen text-naaya-dark font-sans pb-16">
            
            {/* ── 1. Hero Section Pro ── */}
            <section className="max-w-7xl mx-auto px-6 pt-8 md:pt-12 pb-12 md:pb-16 text-center flex flex-col items-center">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-naaya-terracotta/10 border border-naaya-terracotta/20 text-naaya-terracotta text-xs md:text-sm font-bold uppercase tracking-wider mb-6 font-body">
                    <Sparkles className="w-4 h-4" />
                    <span>Espace collectivités &amp; structures d&apos;accueil</span>
                </div>

                <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-heading max-w-4xl leading-tight text-naaya-dark">
                    L&apos;éveil culturel et l&apos;autonomie par le son dans vos établissements
                </h1>

                <p className="mt-6 text-base sm:text-xl text-stone-700 max-w-2xl leading-relaxed">
                    Une conteuse audio sans écran, ultra-robuste et réparable, conçue pour les crèches, écoles maternelles, médiathèques et espaces d&apos;accueil.
                </p>

                {/* Boutons d'action rapides */}
                <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md">
                    <a
                        href="#devis"
                        className={`w-full sm:w-auto ${HAND_DRAWN_CTA_BASE} gap-2 px-8 py-4 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-body font-bold text-base`}
                    >
                        <HandDrawnPillOutline />
                        <span className="relative z-10">Demander un devis en direct</span>
                        <ArrowDown className="relative z-10 w-4 h-4" />
                    </a>
                    <a
                        href="#piliers"
                        className={`w-full sm:w-auto ${HAND_DRAWN_CTA_BASE} gap-2 px-8 py-4 bg-white hover:bg-stone-50 text-naaya-dark font-body font-semibold text-base`}
                    >
                        <HandDrawnPillOutline />
                        <span className="relative z-10">Découvrir les garanties</span>
                    </a>
                </div>

                {/* Chiffres & Badges de réassurance */}
                <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl pt-8 border-t border-stone-200/60 text-left">
                    <div className="bg-white/60 p-4 rounded-2xl border border-stone-200/50">
                        <p className="font-body font-bold text-2xl text-naaya-terracotta">0 écran</p>
                        <p className="text-xs text-stone-600 mt-1">Zéro lumière bleue, respect du développement cognitif</p>
                    </div>
                    <div className="bg-white/60 p-4 rounded-2xl border border-stone-200/50">
                        <p className="font-body font-bold text-2xl text-naaya-green">0 onde</p>
                        <p className="text-xs text-stone-600 mt-1">Aucune onde Wi-Fi ou Bluetooth en diffusion audio</p>
                    </div>
                    <div className="bg-white/60 p-4 rounded-2xl border border-stone-200/50">
                        <p className="font-body font-bold text-2xl text-stone-800">Norme CE</p>
                        <p className="text-xs text-stone-600 mt-1">Conforme EN 71 (sécurité des jouets petite enfance)</p>
                    </div>
                    <div className="bg-white/60 p-4 rounded-2xl border border-stone-200/50">
                        <p className="font-body font-bold text-2xl text-naaya-terracotta">Devis 24h</p>
                        <p className="text-xs text-stone-600 mt-1">Tarifs dégressifs et accompagnement sur-mesure</p>
                    </div>
                </div>
            </section>

            {/* ── 2. Les 4 Piliers Collectivités ── */}
            <section id="piliers" className="max-w-7xl mx-auto px-6 py-16">
                <div className="text-center mb-14">
                    <h2 className="text-2xl sm:text-4xl font-bold font-heading text-naaya-dark">
                        Pourquoi équiper votre structure avec naaya ?
                    </h2>
                    <p className="text-stone-600 mt-3 max-w-xl mx-auto text-base">
                        Chaque détail de la boîte à histoires a été pensé pour simplifier le travail des équipes éducatives et sécuriser les enfants.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {PILIERS.map((pilier, idx) => {
                        const Icon = pilier.icon;
                        return (
                            <div
                                key={idx}
                                className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200/60 flex flex-col justify-between hover:shadow-md transition-shadow"
                            >
                                <div>
                                    <div className="w-12 h-12 rounded-2xl bg-naaya-terracotta/10 text-naaya-terracotta flex items-center justify-center mb-6">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-heading font-bold text-lg text-naaya-dark mb-3">
                                        {pilier.title}
                                    </h3>
                                    <p className="text-sm text-stone-600 leading-relaxed">
                                        {pilier.desc}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ── 3. Cas d'Usage par Structure ── */}
            <section className="bg-white/70 border-y border-stone-200/60 py-16">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <span className="text-xs uppercase font-bold tracking-widest text-naaya-terracotta">Cas pratiques</span>
                        <h2 className="text-2xl sm:text-4xl font-bold font-heading text-naaya-dark mt-2">
                            Adaptée à chaque environnement professionnel
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {CAS_USAGE.map((cas, idx) => {
                            const Icon = cas.icon;
                            return (
                                <div
                                    key={idx}
                                    className="bg-white rounded-3xl p-8 border border-stone-200/60 shadow-xs flex items-start gap-5"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-naaya-green/10 text-naaya-green flex-shrink-0 flex items-center justify-center mt-1">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <span className="text-xs font-bold text-naaya-terracotta uppercase">{cas.subtitle}</span>
                                        <h3 className="font-heading font-bold text-xl text-naaya-dark mt-0.5 mb-2">
                                            {cas.title}
                                        </h3>
                                        <p className="text-sm text-stone-600 leading-relaxed">
                                            {cas.desc}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── 4. Formulaire de Devis B2B ── */}
            <section id="devis" className="max-w-5xl mx-auto px-6 py-20 scroll-mt-20">
                <div className="bg-white rounded-3xl p-8 md:p-12 shadow-md border border-stone-200/80">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-naaya-terracotta uppercase tracking-wider mb-2">
                            <FileText className="w-4 h-4" />
                            <span>Devis express gratuit</span>
                        </div>
                        <h2 className="text-2xl sm:text-4xl font-bold font-heading text-naaya-dark">
                            Demandez votre devis sur-mesure
                        </h2>
                        <p className="text-sm sm:text-base text-stone-600 mt-2">
                            Remplissez ce formulaire en 1 minute. Notre référent collectivités vous adresse un devis officiel et notre catalogue pédagogique sous 24h ouvrées.
                        </p>
                    </div>

                    {/* Composant Client Interactif */}
                    <DevisForm />
                </div>
            </section>

            {/* ── 5. FAQ B2B ── */}
            <section className="max-w-4xl mx-auto px-6 py-12">
                <h3 className="text-2xl font-bold font-heading text-center text-naaya-dark mb-8">
                    Questions fréquentes des collectivités
                </h3>
                <div className="space-y-4">
                    <div className="bg-white p-6 rounded-2xl border border-stone-200/60">
                        <h4 className="font-heading font-bold text-base text-naaya-dark flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-naaya-green" />
                            Comment fonctionne la facturation pour les commandes professionnelles ?
                        </h4>
                        <p className="text-sm text-stone-600 mt-2 pl-6 leading-relaxed">
                            Nous émettons un devis officiel détaillé sous 24h ouvrées. Dès validation de votre commande, nous vous transmettons la facture avec toutes nos coordonnées bancaires pour un règlement simple par virement.
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-stone-200/60">
                        <h4 className="font-heading font-bold text-base text-naaya-dark flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-naaya-green" />
                            Proposez-vous des tarifs dégressifs pour les commandes en volume ?
                        </h4>
                        <p className="text-sm text-stone-600 mt-2 pl-6 leading-relaxed">
                            Absolument. Nos remises s&apos;appliquent dès 4 boîtes commandées, avec des échelons avantageux à 10, 25 et 50 unités, incluant des packs de câbles et supports adaptés.
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-stone-200/60">
                        <h4 className="font-heading font-bold text-base text-naaya-dark flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-naaya-green" />
                            Les histoires sont-elles adaptées aux programmes scolaires ?
                        </h4>
                        <p className="text-sm text-stone-600 mt-2 pl-6 leading-relaxed">
                            Oui. Nos récits sont spécialement calibrés pour le cycle 1 (Éducation nationale) et les crèches : travail de l&apos;écoute active, enrichissement lexical, contes de tous les continents et inclusion bienveillante.
                        </p>
                    </div>
                </div>
            </section>

        </div>
    );
}
