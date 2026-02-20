import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Contact | naaya',
    description: 'Une question ou un mot doux ? Contactez l\'équipe naaya dans les Hauts-de-France.',
};

export default function ContactPage() {
    return (
        <main className="flex-grow flex flex-col items-center w-full bg-naaya-cream text-naaya-text min-h-screen">
            {/* Hero Section */}
            <section className="w-full max-w-[1200px] mx-auto px-6 pt-16 pb-12 text-left md:text-center">
                <div className="flex flex-col gap-2 mb-4">
                    <span className="text-primary font-medium tracking-wide uppercase text-xs">Contact</span>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-naaya-text font-heading">
                        Nous sommes à votre écoute.
                    </h1>
                </div>
                <p className="text-2xl md:text-3xl text-[#896c61] font-handwriting italic font-medium transform -rotate-1 inline-block mt-2">
                    On papote ?
                </p>
                <div className="mt-6 flex flex-col items-start md:items-center text-naaya-text/80 font-medium text-sm gap-1">
                    <p className="flex items-center gap-2"><span className="material-symbols-outlined text-sm">mail</span> contact@my-naaya.com</p>
                    <p className="flex items-center gap-2"><span className="material-symbols-outlined text-sm">location_on</span> Hauts-de-France</p>
                </div>
            </section>

            {/* Quick Access Grid */}
            <section className="w-full max-w-[1200px] mx-auto px-6 pb-16">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                    {/* SAV Card */}
                    <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-[#f4f1f0] group">
                        <div className="bg-naaya-cream w-12 h-12 rounded-full flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-2xl">support_agent</span>
                        </div>
                        <h3 className="text-lg font-bold mb-2 font-heading">Service client</h3>
                        <p className="text-[#896c61] text-sm mb-4">Une question sur votre commande ou un retour ?</p>
                        <a className="text-primary font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all" href="mailto:contact@my-naaya.com?subject=[SAV]%20Demande%20assistance">
                            sav@my-naaya.com
                            <span className="material-symbols-outlined text-sm">arrow_forward</span>
                        </a>
                    </div>
                    {/* Presse Card */}
                    <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-[#f4f1f0] group">
                        <div className="bg-naaya-cream w-12 h-12 rounded-full flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-2xl">newspaper</span>
                        </div>
                        <h3 className="text-lg font-bold mb-2 font-heading">Presse</h3>
                        <p className="text-[#896c61] text-sm mb-4">Pour les demandes média, interviews et kits presse.</p>
                        <a className="text-primary font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all" href="mailto:contact@my-naaya.com?subject=[Presse]%20Demande%20information">
                            presse@my-naaya.com
                            <span className="material-symbols-outlined text-sm">arrow_forward</span>
                        </a>
                    </div>
                    {/* Partenaires Card */}
                    <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-[#f4f1f0] group">
                        <div className="bg-naaya-cream w-12 h-12 rounded-full flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-2xl">handshake</span>
                        </div>
                        <h3 className="text-lg font-bold mb-2 font-heading">Partenaires</h3>
                        <p className="text-[#896c61] text-sm mb-4">Collaborons ensemble pour créer de la magie.</p>
                        <a className="text-primary font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all" href="mailto:contact@my-naaya.com?subject=[Partenaires]%20Proposition%20de%20collaboration">
                            hello@my-naaya.com
                            <span className="material-symbols-outlined text-sm">arrow_forward</span>
                        </a>
                    </div>
                </div>
            </section>

            {/* Form Section */}
            <section className="w-full max-w-[1200px] mx-auto px-6 pb-20 text-left">
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden flex flex-col lg:flex-row min-h-[600px]">
                    {/* Left: Visual & Friendly Note */}
                    <div className="lg:w-5/12 relative bg-gray-100 flex flex-col justify-end p-8 text-white">
                        <div className="absolute inset-0 z-0">
                            <img
                                alt="Membres de l'équipe travaillant ensemble"
                                className="w-full h-full object-cover"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCgrLq4NE6aYyeRqTYX-8beo7OL99Jfn8B74Em4u8jVSywZZnhMx8pjjfEgzFSwAkaZJgbxX0k81kyKWervZvfsy8k8nYlqYOgY9UEd0GjKgMB8F6hePystSdSMdUqruupg-Yb0KsanT88HWASqHBB5_2E8UTqlV3iCnYfcRHKYzSgXJgKd6cCy3GOqDkBsRFHapdbNvIiEj4R1WcvuQQ3PmREGXmK-hqmECbDk-8Aa1lV9ZGb5-EBIYx32kmmlDYreIJFgb_2eJyJf"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10"></div>
                        </div>
                        <div className="relative z-10">
                            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-xl">
                                <div className="flex items-center gap-2 mb-3 text-naaya-gold">
                                    <span className="material-symbols-outlined">schedule</span>
                                    <span className="text-sm font-bold uppercase tracking-wider">Temps de réponse</span>
                                </div>
                                <p className="text-lg font-medium leading-relaxed">
                                    "On vous répond généralement en moins de 24h (sauf le dimanche, on raconte des histoires à nos enfants)."
                                </p>
                                <div className="mt-4 flex items-center gap-3">
                                    <div className="flex -space-x-2">
                                        <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-300 bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDoLdQvcKRPWq2LpC286eJokFghfKr_qhJoLsJNHAxNScgNr1GLpn6XtJT9kbhQVnqYbaJkZwUumHd6YLl_qACIoOuOxp3ougff-leyJFfrq8AN8QDUQNj-mUewwpM6HlT41zSwnJgTBjv_N7zehv51b-tQHXJKBoEIFvF1RmnDJ7KFWKOEKt8hLfDm3grZt39IXrYURnaiLJlOYATyOpnTp1VL8c8NR4Jzv7WN0VkRLx3KC-_k-x3RuUth3v9nXMZb_U5Qq86DxjTY')" }}></div>
                                        <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-300 bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBdYNqfxlWAOYxFVwrre7uQ07hwclH714250arrowIxO1GCB5P5oht_4hIlnse0yCRX_2N6E-tL8ejGcXASeGDO_w41H51jZ13-DOdyay7yAgAlZL2d_NbykzpzaeZz3v3ycVzhtyiSZY_LTTVpe27Jpd7tRGoeUYH-rfAowvpV5_3zzL1gR2mA-Fy6TOy1i3rQUHf0aEhtFnqk3gcW58kmclgWKtY3g-85oVH1KXgNUG5_n8T6OCoA8idOfhrlMQXdlejlpcxgzN0a')" }}></div>
                                        <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-300 bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBdua8dVXRu1Tzuf7PJGSIyQG6dKJX_86pcyDrV2pLJO1dt1I2_3YHhWMDefUSQLOC6umcBxZN5aekD4zmGaVSQWH4vytERPA69YpbODJTvZLhgfaP53nj1IWEEZ0TkhP9KcVNm26-YNc1LZFLHOnul0gIsZf7me1W0zcaw6VwC01cTt-X8OMcMUCMrjzbxcLJffvaC9G-rzKeV-pTJ8AekmGqluR1aUmuTAafgosFuMcve4UiRfSEGG0iDnMj5WfNhXKn_xrtqEKwc')" }}></div>
                                    </div>
                                    <span className="text-sm text-gray-200">L'équipe naaya</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Form */}
                    <div className="lg:w-7/12 p-8 lg:p-12 bg-white">
                        <h2 className="text-2xl font-bold mb-6 text-naaya-text font-heading text-left md:text-center">Envoyez-nous un message</h2>
                        <form className="space-y-6" action="#">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-naaya-text" htmlFor="name">Nom complet</label>
                                    <input
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-400 bg-gray-50 text-naaya-text"
                                        id="name"
                                        name="name"
                                        placeholder="Ex: Marie Dupont"
                                        type="text"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-naaya-text" htmlFor="email">Email</label>
                                    <input
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-400 bg-gray-50 text-naaya-text"
                                        id="email"
                                        name="email"
                                        placeholder="marie@exemple.com"
                                        type="email"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-naaya-text" htmlFor="subject">Sujet</label>
                                <div className="relative">
                                    <select
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all bg-gray-50 appearance-none text-naaya-text"
                                        id="subject"
                                        name="subject"
                                        defaultValue=""
                                        required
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
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-gray-400 bg-gray-50 resize-none text-naaya-text"
                                    id="message"
                                    name="message"
                                    placeholder="Dites-nous tout..."
                                    rows={5}
                                    required
                                ></textarea>
                            </div>
                            <div className="pt-2 flex justify-start md:justify-center">
                                <button
                                    className="group w-full md:w-auto bg-primary text-white font-bold py-3.5 px-8 rounded-xl shadow-md hover:shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                                    type="submit"
                                >
                                    <span>Envoyer mon message</span>
                                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">send</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </section>

            {/* FAQ Callout Banner */}
            <section className="w-full bg-naaya-gold/40 border-t border-naaya-gold/20">
                <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-6 text-left md:text-center">
                    <div className="flex items-center gap-4">
                        <div className="bg-white p-3 rounded-full text-primary shadow-sm hidden sm:block">
                            <span className="material-symbols-outlined text-2xl">help</span>
                        </div>
                        <div className="text-left">
                            <h3 className="text-lg font-bold text-naaya-text font-heading">Votre réponse est peut-être déjà ici</h3>
                            <p className="text-naaya-text/80 text-sm">Consultez notre foire aux questions pour gagner du temps.</p>
                        </div>
                    </div>
                    <Link href="/faq" className="whitespace-nowrap bg-white text-naaya-text hover:text-primary font-bold py-3 px-6 rounded-xl border border-transparent shadow-sm hover:shadow-md transition-all">
                        Consulter la faq
                    </Link>
                </div>
            </section>
        </main>
    );
}
