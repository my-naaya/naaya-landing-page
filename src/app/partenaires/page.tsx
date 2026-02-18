import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: "Nos partenaires",
    description: "Découvrez les acteurs et institutions qui accompagnent naaya dans son aventure.",
    robots: {
        index: true,
        follow: true,
    }
};

export default function PartnersPage() {
    return (
        <div className="w-full bg-naaya-cream text-naaya-dark font-sans">
            <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
                {/* Main Content */}
                <div className="flex-grow flex flex-col items-center w-full">
                    {/* Hero Section */}
                    <section className="w-full max-w-[1200px] px-6 py-12 md:py-20 flex flex-col md:flex-row gap-12 items-start">
                        <div className="flex-1 flex flex-col gap-6 max-w-2xl">
                            <h1 className="text-naaya-dark text-4xl md:text-5xl font-extrabold leading-[1.1] tracking-tight font-heading">
                                Un réseau au service de l'imaginaire
                            </h1>
                            <p className="text-naaya-dark/80 text-lg md:text-xl font-medium leading-relaxed max-w-xl">
                                Nous collaborons avec des acteurs passionnés pour promouvoir la diversité culturelle et soutenir la création sous toutes ses formes. Ensemble, nous construisons un écosystème durable.
                            </p>

                            {/* Anchor Navigation */}
                            <div className="flex flex-wrap gap-8 mt-8 pt-8 border-t border-naaya-dark/10">
                                <a href="#editions" className="group flex items-center gap-2 text-naaya-dark font-bold text-base hover:text-naaya-terracotta transition-colors">
                                    Éditions
                                    <span className="block h-0.5 w-0 bg-naaya-terracotta transition-all duration-300 group-hover:w-full"></span>
                                </a>
                                <a href="#distributeurs" className="group flex items-center gap-2 text-naaya-dark font-bold text-base hover:text-naaya-terracotta transition-colors">
                                    Distributeurs
                                    <span className="block h-0.5 w-0 bg-naaya-terracotta transition-all duration-300 group-hover:w-full"></span>
                                </a>
                                <a href="#institutions" className="group flex items-center gap-2 text-naaya-dark font-bold text-base hover:text-naaya-terracotta transition-colors">
                                    Institutions
                                    <span className="block h-0.5 w-0 bg-naaya-terracotta transition-all duration-300 group-hover:w-full"></span>
                                </a>
                            </div>
                        </div>

                        {/* Hero Abstract Visual */}
                        <div className="hidden md:flex flex-1 justify-end items-center">
                            <div className="relative w-64 h-64 md:w-96 md:h-96 rounded-full bg-gradient-to-tr from-[#e6e2d8] to-white flex items-center justify-center shadow-inner overflow-hidden">
                                <span className="material-symbols-outlined text-9xl text-naaya-terracotta/20 scale-[2]">hub</span>
                            </div>
                        </div>
                    </section>

                    {/* Partners Content */}
                    <div className="w-full max-w-[1200px] px-6 pb-24 flex flex-col gap-24">

                        {/* Section: Éditions */}
                        <section id="editions" className="scroll-mt-32">
                            <div className="grid md:grid-cols-12 gap-10">
                                <div className="md:col-span-4 flex flex-col gap-4 sticky top-32 h-fit">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="bg-naaya-terracotta/10 p-2 rounded-lg text-naaya-terracotta">
                                            <span className="material-symbols-outlined">menu_book</span>
                                        </span>
                                        <h2 className="text-3xl font-bold text-naaya-dark font-heading">Éditions</h2>
                                    </div>
                                    <p className="text-naaya-dark/70 text-base leading-relaxed">
                                        Découvrez les maisons d'édition qui façonnent le paysage littéraire de demain. Des partenaires engagés pour la qualité et l'originalité des œuvres.
                                    </p>
                                    <a href="#" className="inline-flex items-center text-naaya-terracotta font-bold text-sm mt-2 hover:underline decoration-2 underline-offset-4">
                                        Voir tous les éditeurs <span className="material-symbols-outlined text-sm ml-1">arrow_forward</span>
                                    </a>
                                </div>
                                <div className="md:col-span-8">
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                        {/* Cards Loop */}
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuANBW1E0C5hf2RzwHL5Um0t42WAAHMOxTJpjScfk7ASGXxCbBpOFniIu4YU78Wy2EBy02yUUQlxTS1eE2Qt84nNhfVikAkQQDffe4DhiYGOJhvyaPI2nb9IJPXUtp4z-1X0Hc0kIar6D3-m83pUoWwV1fQ4k8jUL5gSPVSAY8UCJBWDJHDUTHmxccZcg7rBmdGZHxTp8cKbbi1GkZ6wr9agb-EWKqW1ug8sC_7qQZKrJOwNJqgmU58Pzx7kShpuw35Hv7ss0hvAW-kr" alt="Gallimard logo" className="h-8 w-auto object-contain filter grayscale contrast-120 opacity-80 transition-all duration-300 group-hover:grayscale-0 group-hover:contrast-100 group-hover:opacity-100" />
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAVa3v9LqtE45XWws8FBtYBAlRv4m5HQsd8LH1j_TXvra47AV7qJ8PCSJYEsrYbLAfk3jJxz-AQ_7uCW1bVVtJn7H1xxtaNl7M2aBMahWC-3ARZo1BxU9PzjGBYvSHvQtZ2jOk4P7vfqA7yyraO-Lv7SEgq2A9ZpM4SpadxITuGRRB2YwIs71c0jH_GEhEzwA5lXAvzncPVmGbNCNkG8yuqqGtUXLwH6bkYPANupQ3dslRyRpaVeGE0rEtSAhN6uXeLnbXuBsKO-k_L" alt="Actes Sud logo" className="h-12 w-auto object-contain filter grayscale contrast-120 opacity-80 transition-all duration-300 group-hover:grayscale-0 group-hover:contrast-100 group-hover:opacity-100" />
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAqiLh_cjdw2F_ytzpJg8Rut47orq9gDCJ1majSaSPV8fg0rLc6fLthnNeyNp1hKKlgiE2hCFmWNoEw8R5GfdCGxKJXV1qN6FkpjfLqwcKS6keubZNVfbnMM7xmGPQhnsDmjrwxM8J2bgQ7FkdP9YgZK5zd3D7t7RhJuGJqS6cl4SAS4Q74RxpBjBfCOUKHCSVnAHYwhD6GOJs5fnb1necZziKbhKdBw37IX_B19oIEak65cQCIPURjYUKM-TVmsy4zgK-VgpjGNvJU" alt="Grasset logo" className="h-10 w-auto object-contain filter grayscale contrast-120 opacity-80 transition-all duration-300 group-hover:grayscale-0 group-hover:contrast-100 group-hover:opacity-100" />
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuA_FMxRGS_N50QBVzp9BXmsO-sE6_Ku-JTEunSU9zA1Cl1SErKmEjopuds-02qcONKZrYQVFLHlqMi5FLgHSncZSSxkdWjmj4lsU0AOKU4MMJqzTCgk9FYmi5hRGQHwYlsRyIF0-nJ8r83dHS1TlvuvvUByniPcAgZEjjXG3wbMfEWs1rZPct69OTdsTkOjmcQC59EWn-dXgpmFhLY2LkgG9Ahj5VOzwCmifF_KgyrQzJNt2jgf5N9z39NAftrkOxDnJAzlOvyC6Fb-" alt="Seuil logo" className="h-10 w-auto object-contain filter grayscale contrast-120 opacity-80 transition-all duration-300 group-hover:grayscale-0 group-hover:contrast-100 group-hover:opacity-100" />
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCa6rJx0f8c7YgjWPA3pqfNXj8g9Ypb9bpq2Z-oX5ZM6tqRtsFu9XjWh6mk1TCRrLsdti14Jo2faalGjqBHFv4Qp3QDSNk7WnOHmgd7iX92RTBudTmPWn2BJfD2RphBKno9vnvfT-9VQNC9pK0VMqBnpNnubIHtfHxR4wiFK22CALjhlLYt4WGx_hsfICblPVh_pwFf-zOOfMBS4LqXfgxCnHr6X8fuFzKFhubnW3LVzIJuUws8D_R0tvJbuABOiAl1-FmkZw0gmhXq" alt="Albin Michel logo" className="h-12 w-auto object-contain filter grayscale contrast-120 opacity-80 transition-all duration-300 group-hover:grayscale-0 group-hover:contrast-100 group-hover:opacity-100" />
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuA0SpfGyG8gV-OvLJJMJytKXfYtGJ2lquanroTlS0ApyiIO_EqlAwR-Isax3MB_Hip-OCGubcMwfDTtM4YFUt7K1Ll_dqBvSBNEdAX3Tjt9LEbSTGonkGeAsT-6jV3aJex8mJ2W8b8NWWPz_oWQNWhIumUgpssosAvvqZYgk5on2rLeV8OKZMi6eF-fXaP3j5VSGKyDCKOCfzkSbfY6RgGuV-vhI1Ok0F91RiWFf2f-0sSucNPqPcNtZgCAhLSfJR07NgeIjY-_ypFR" alt="Flammarion logo" className="h-5 w-auto object-contain filter grayscale contrast-120 opacity-80 transition-all duration-300 group-hover:grayscale-0 group-hover:contrast-100 group-hover:opacity-100" />
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-xl font-serif font-black tracking-widest text-naaya-dark">MINUIT</div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-2xl font-sans font-bold text-naaya-dark">P.O.L</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Section: Distributeurs */}
                        <section id="distributeurs" className="scroll-mt-32">
                            <div className="grid md:grid-cols-12 gap-10">
                                <div className="md:col-span-4 flex flex-col gap-4 sticky top-32 h-fit">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="bg-naaya-terracotta/10 p-2 rounded-lg text-naaya-terracotta">
                                            <span className="material-symbols-outlined">local_shipping</span>
                                        </span>
                                        <h2 className="text-3xl font-bold text-naaya-dark font-heading">Distributeurs</h2>
                                    </div>
                                    <p className="text-naaya-dark/70 text-base leading-relaxed">
                                        Un réseau logistique robuste assurant que chaque œuvre trouve son chemin vers les librairies et les lecteurs, partout dans le monde.
                                    </p>
                                    <a href="#" className="inline-flex items-center text-naaya-terracotta font-bold text-sm mt-2 hover:underline decoration-2 underline-offset-4">
                                        Voir le réseau <span className="material-symbols-outlined text-sm ml-1">arrow_forward</span>
                                    </a>
                                </div>
                                <div className="md:col-span-8">
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-lg font-bold text-naaya-dark">SODIS</div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-lg font-bold text-naaya-dark">INTERFORUM</div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-lg font-bold text-naaya-dark">HACHETTE</div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-lg font-bold text-naaya-dark">MDS</div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-lg font-bold text-naaya-dark">UNION</div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-lg font-bold text-naaya-dark">DILICOM</div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-lg font-bold text-naaya-dark">ELECTRE</div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <span className="material-symbols-outlined text-4xl text-naaya-dark/20">add</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Section: Institutions */}
                        <section id="institutions" className="scroll-mt-32">
                            <div className="grid md:grid-cols-12 gap-10">
                                <div className="md:col-span-4 flex flex-col gap-4 sticky top-32 h-fit">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="bg-naaya-terracotta/10 p-2 rounded-lg text-naaya-terracotta">
                                            <span className="material-symbols-outlined">account_balance</span>
                                        </span>
                                        <h2 className="text-3xl font-bold text-naaya-dark font-heading">Institutions</h2>
                                    </div>
                                    <p className="text-naaya-dark/70 text-base leading-relaxed">
                                        Le soutien public et privé indispensable à la vitalité de la création. Nos alliés institutionnels garantissent la pérennité de nos actions.
                                    </p>
                                    <a href="#" className="inline-flex items-center text-naaya-terracotta font-bold text-sm mt-2 hover:underline decoration-2 underline-offset-4">
                                        En savoir plus <span className="material-symbols-outlined text-sm ml-1">arrow_forward</span>
                                    </a>
                                </div>
                                <div className="md:col-span-8">
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-center">
                                                <div className="text-sm font-bold text-naaya-dark">CNL</div>
                                                <div className="text-[10px] uppercase tracking-wide text-naaya-dark/60">Centre National du Livre</div>
                                            </div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-center">
                                                <div className="text-sm font-bold text-naaya-dark">DRAC</div>
                                                <div className="text-[10px] uppercase tracking-wide text-naaya-dark/60">Affaires Culturelles</div>
                                            </div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-center">
                                                <div className="text-sm font-bold text-naaya-dark">Institut Français</div>
                                            </div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-center">
                                                <div className="text-sm font-bold text-naaya-dark">UNESCO</div>
                                            </div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-center">
                                                <div className="text-sm font-bold text-naaya-dark">Région IdF</div>
                                            </div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-center">
                                                <div className="text-sm font-bold text-naaya-dark">SGDL</div>
                                            </div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <div className="text-center">
                                                <div className="text-sm font-bold text-naaya-dark">SOFIA</div>
                                            </div>
                                        </div>
                                        <div className="group bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center aspect-square border border-naaya-dark/5 cursor-pointer">
                                            <span className="material-symbols-outlined text-4xl text-naaya-dark/20">add</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                {/* CTA Block */}
                <section className="w-full bg-naaya-dark text-white py-24 px-6 flex justify-center">
                    <div className="w-full max-w-[1200px] flex flex-col md:flex-row items-center justify-between gap-10">
                        <div className="flex flex-col gap-4 max-w-2xl text-center md:text-left">
                            <h2 className="text-3xl md:text-4xl font-bold leading-tight font-heading">Vous partagez nos valeurs ? <br />Construisons la suite ensemble.</h2>
                            <p className="text-white/70 text-lg">Rejoignez un réseau dynamique dédié à l'innovation culturelle.</p>
                        </div>
                        <button className="flex min-w-[200px] cursor-pointer items-center justify-center overflow-hidden rounded-xl h-14 px-8 bg-naaya-terracotta hover:bg-orange-600 text-white text-base font-bold leading-normal tracking-wide transition-all shadow-lg hover:shadow-naaya-terracotta/30">
                            <span className="truncate">Devenir partenaire</span>
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
}
