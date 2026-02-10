import React from 'react';
import { MOCK_USER } from '../../data/mockUser';

const ProfileTab: React.FC = () => {
    const user = MOCK_USER.profile;
    const defaultAddress = user.addresses.find(a => a.isDefault);

    return (
        <div className="space-y-8">
            <div className="border-b border-naaya-cream pb-4">
                <h2 className="text-2xl font-bold text-naaya-dark font-sans">Informations Personnelles</h2>
                <p className="text-naaya-dark/50">Gérez vos informations de compte et de livraison.</p>
            </div>

            {/* Grille Infos */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Coordonnées */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-naaya-dark flex items-center gap-2">
                        <span>👤</span> Identité
                    </h3>
                    <div className="bg-naaya-cream/30 p-5 rounded-xl space-y-3">
                        <div>
                            <p className="text-xs text-naaya-dark/50 uppercase font-bold">Prénom & Nom</p>
                            <p className="font-medium text-naaya-dark">{user.firstName} {user.lastName}</p>
                        </div>
                        <div>
                            <p className="text-xs text-naaya-dark/50 uppercase font-bold">Email</p>
                            <p className="font-medium text-naaya-dark">{user.email}</p>
                        </div>
                        <div>
                            <p className="text-xs text-naaya-dark/50 uppercase font-bold">Téléphone</p>
                            <p className="font-medium text-naaya-dark">{user.phone || 'Non renseigné'}</p>
                        </div>
                        <button className="text-sm text-naaya-terracotta underline font-medium pt-2">
                            Modifier mes informations
                        </button>
                    </div>
                </div>

                {/* Adresse */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-naaya-dark flex items-center gap-2">
                        <span>📍</span> Adresse de livraison par défaut
                    </h3>
                    {defaultAddress ? (
                        <div className="bg-naaya-cream/30 p-5 rounded-xl space-y-2">
                            <p className="font-bold text-naaya-dark">{defaultAddress.name}</p>
                            <p className="text-naaya-dark/80">{defaultAddress.street}</p>
                            <p className="text-naaya-dark/80">{defaultAddress.postalCode} {defaultAddress.city}</p>
                            <p className="text-naaya-dark/80">{defaultAddress.country}</p>
                            <div className="pt-3 flex gap-4">
                                <button className="text-sm text-naaya-terracotta underline font-medium">Modifier</button>
                                <button className="text-sm text-naaya-dark/50 hover:text-naaya-dark font-medium">Gérer les adresses</button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-naaya-cream/30 p-5 rounded-xl flex flex-col items-center justify-center text-center py-8">
                            <p className="text-naaya-dark/60 mb-3">Aucune adresse enregistrée</p>
                            <button className="text-sm bg-naaya-dark text-white px-4 py-2 rounded-lg">Ajouter une adresse</button>
                        </div>
                    )}
                </div>
            </div>

            {/* Préférences (Mock) */}
            <div className="pt-8 border-t border-naaya-cream">
                <h3 className="text-lg font-semibold text-naaya-dark mb-4">Préférences de communication</h3>
                <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-naaya-terracotta rounded focus:ring-naaya-terracotta" />
                        <span className="text-naaya-dark/80">Recevoir la newsletter Naaya (nouveautés et astuces)</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-naaya-terracotta rounded focus:ring-naaya-terracotta" />
                        <span className="text-naaya-dark/80">Être notifié des sorties de nouvelles histoires</span>
                    </label>
                </div>
            </div>
        </div>
    );
};

export default ProfileTab;
