"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function ThankYouPage() {
    const [copySuccess, setCopySuccess] = useState(false);
    const referralLink = "https://naaya.fr/cadeau/123";

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(referralLink);
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        } catch (err) {
            console.error('Failed to copy!', err);
        }
    };

    return (
        <div className="flex-1 flex flex-col items-center justify-start py-10 px-4 max-w-[900px] mx-auto w-full">
            {/* Hero Section */}
            <section className="w-full text-center mb-12 relative">
                <div className="magical-glow absolute inset-0 -z-10 scale-150"></div>
                <div className="relative mb-8 flex justify-center">
                    <div className="relative group">
                        {/* Magical Aura Ring */}
                        <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-110"></div>
                        <div className="relative w-64 h-64">
                            <Image
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDy5ySkPl_fz08vIvbGJxXCbXZF15DQ3_GustEjBJSilwuj6kxkCftdS1c7_ooYyL83a5fmXsRsvycOiWIGR7aRdxh_GPh1rL435vUD0n_69K1Zjds1Op4HZzI_6Si7niWme3JxRlrqgnGaiYRwg4LMEZttHG9Caf354JsscOHrqtLcAs6YLrD0zcY7MC2u84t2AZR_iEYqSeSbVEuPBJdonBhVkSQYtomDTJghhQPBpJM2wXp9ZGaIGDvrh_RnZI8DwXCmJqt7Q_jW"
                                alt="naaya Box"
                                className="object-contain rounded-2xl drop-shadow-2xl"
                                fill
                                sizes="(max-width: 768px) 100vw, 256px"
                                priority
                            />
                        </div>
                    </div>
                </div>
                <h1 className="font-black mb-4 leading-tight text-naaya-dark">
                    Merci de rejoindre la famille naaya !
                </h1>
                <p className="opacity-80 font-medium text-naaya-green">
                    C&apos;est officiel, l&apos;aventure commence !
                </p>
            </section>

            {/* Referral Card (The Gift Focus) */}
            <section className="w-full mb-12">
                <div className="bg-naaya-yellow rounded-24 p-8 referral-card-shadow flex flex-col md:flex-row items-center gap-8 border border-primary/10">
                    <div className="flex-1 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest mb-4">
                            <span className="material-symbols-outlined text-sm">auto_awesome</span> Offre Spéciale
                        </div>
                        <h2 className="font-bold mb-3 text-naaya-dark">Partagez le secret naaya</h2>
                        <p className="text-naaya-green/70 leading-relaxed mb-6">
                            Faites découvrir naaya à un proche. Il reçoit <strong>10€ de réduction</strong> et vous recevez <strong>10€ crédités</strong> sur votre compte.
                        </p>
                        <button
                            onClick={handleCopy}
                            className="w-full md:w-auto px-8 py-4 bg-primary text-white rounded-full font-bold shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-2 relative overflow-hidden"
                        >
                            <span className="material-symbols-outlined">content_copy</span>
                            {copySuccess ? "Lien copié !" : "Copier mon lien magique"}
                        </button>
                    </div>
                    <div className="w-full md:w-1/3 aspect-square rounded-24 overflow-hidden relative border-2 border-primary/20">
                        <Image
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAdZ3ET7SqyJju34CmnNefIL0XZq2qk77WBKTPAsU5TdD0JA-vhuN8lvUMV2vxlY6gql-2XOav2cyf1Ec-Ljor7Sajz_Y_cIV3kCbmU1teBCsAv2BdnPuMD39nlpmx7iC5ZcaCvwlvL82SHV3Yruba5QwJLtq6jd1oDpxYOCe7D_EHkt0MQWtf-wPcqx5v2m2NQbvQNT547lanqTUOH_qGGf282WuZMbSoaYVvL7uE46njIM6UHJimsdbU-5pAcgpR5B9jgMzlFDjUr"
                            alt="Beautifully wrapped gift box"
                            className="object-cover"
                            fill
                            sizes="(max-width: 768px) 100vw, 300px"
                        />
                    </div>
                </div>
            </section>

            {/* Order Summary Section */}
            <section className="w-full">
                <h2 className="font-bold mb-6 px-2 text-naaya-dark">Récapitulatif de la commande</h2>
                <div className="bg-white rounded-24 p-8 shadow-sm border border-primary/5">
                    {/* Items */}
                    <div className="space-y-6 pb-8 border-b border-primary/5">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-xl bg-background-light flex items-center justify-center overflow-hidden border border-primary/10 relative">
                                    <Image
                                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuClyLJZbkC6hsWeLz6a-J2Y-1oLkajZemS1JRgqe3wexsaM2u4fLlZ1AlY9QAxoq9XPJEd1ivjM77dRWZVwozeRmYvp3x7rZ3AZVhtKnI6ATqN8ir5qgRXsa_uZEF8kU1d3qldYsS5ANomM_podXKEYZbil_zkAANP7IydUhtFre35lkGUXPnOXT8-y-eBnU3DHrzdvtyy1b_SI3O6FG8cmz-X9A8K_jHt9dAgriD7AKCDkC4gQoBkXrsGq1Wbbh0LhEbKK9svRLA_I"
                                        alt="La Boîte naaya"
                                        className="object-cover"
                                        fill
                                        sizes="64px"
                                    />
                                </div>
                                <div>
                                    <p className="font-quicksand font-bold text-lg text-naaya-dark">La Boîte naaya</p>
                                    <p className="text-sm opacity-60 text-naaya-green">Édition Standard</p>
                                </div>
                            </div>
                            <p className="font-opensans text-primary text-lg">79,00€</p>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-xl bg-background-light flex items-center justify-center overflow-hidden border border-primary/10 relative">
                                    <Image
                                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1xwQzZIGVSj_EgJ0qRRrSdIXGfn7E8o-gr3OfDaC4oaYcFdutgroqoN3oQgtolaUJXDoCQJPRGpc1_9o7ixykVJgG171sk23-qdztYx_RPt0U5aN2kvv_cdwHeGBXegptL7cgAAwdlO6wHP06_2SWwYh2eNWbHJsIr-YwHhpWFQllo5N7HDtGleeyJoPuNslobPrcQjF1eaZSBEk0vdp8w72756K1ud_-KgSMbrfMlxN_mT0mgzb5P_rS73tbvFqvbQCS2MVyAHOt"
                                        alt="Abonnement 10 histoires"
                                        className="object-cover"
                                        fill
                                        sizes="64px"
                                    />
                                </div>
                                <div>
                                    <p className="font-quicksand font-bold text-lg text-naaya-dark">Abonnement 10 histoires</p>
                                    <p className="text-sm opacity-60 text-naaya-green">Accès numérique immédiat</p>
                                </div>
                            </div>
                            <p className="font-opensans text-primary text-lg">29,00€</p>
                        </div>
                    </div>
                    {/* Totals */}
                    <div className="py-8 space-y-3">
                        <div className="flex justify-between text-base md:text-lg font-medium opacity-70 text-naaya-green">
                            <span>Sous-total</span>
                            <span>108,00€</span>
                        </div>
                        <div className="flex justify-between text-base md:text-lg font-medium opacity-70 text-naaya-green">
                            <span>Livraison</span>
                            <span>0,00€</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                            <h2 className="font-black text-naaya-green">Total</h2>
                            <h2 className="font-black text-naaya-green">108,00€</h2>
                        </div>
                    </div>
                    {/* Shipping Address */}
                    <div className="bg-background-light/50 rounded-xl p-6 mt-4 border border-primary/5">
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2 opacity-60 text-naaya-green">
                            <span className="material-symbols-outlined text-sm">local_shipping</span>
                            Adresse de livraison
                        </h3>
                        <p className="text-naaya-green font-medium">
                            Jean Dupont<br />
                            12 Rue de la Magie<br />
                            75001 Paris, France
                        </p>
                    </div>
                </div>

                {/* Direct Access Link */}
                <div className="text-center mt-10 mb-20">
                    <Link href="/dashboard" className="inline-flex items-center gap-2 text-primary font-bold underline underline-offset-4 decoration-2 hover:opacity-80 transition-opacity">
                        <span className="material-symbols-outlined">auto_stories</span>
                        Accéder à ma bibliothèque d&apos;histoires maintenant
                    </Link>
                </div>
            </section>
        </div>
    );
}
