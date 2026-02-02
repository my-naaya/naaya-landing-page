import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { MOCK_USER } from '../../../data/mockUser';

const AccountLayout: React.FC = () => {
    const navigate = useNavigate();
    const user = MOCK_USER.profile;

    const handleLogout = () => {
        // Simulation déconnexion
        if (confirm("Voulez-vous vraiment vous déconnecter ? (Simulation)")) {
            navigate('/');
        }
    };

    const navItems = [
        { path: '/compte', exact: true, label: 'Mon Profil', icon: '👤' },
        { path: '/compte/commandes', label: 'Mes Commandes', icon: '📦' },
        { path: '/compte/bibliotheque', label: 'Ma Bibliothèque', icon: '❤️' },
        { path: '/compte/historique', label: 'Historique', icon: 'clock' }, // using text/emoji icon approach or component
    ];

    return (
        <div className="bg-naaya-cream min-h-screen pt-4 md:pt-12 pb-20">
            <div className="max-w-6xl mx-auto px-4 md:px-6">

                {/* Header Compte */}
                <div className="flex flex-col md:flex-row items-center gap-6 mb-8 md:mb-12">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg">
                        <img
                            src={user.avatarUrl}
                            alt={user.firstName}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="text-center md:text-left">
                        <h1 className="text-3xl font-bold text-naaya-dark font-sans">
                            Bonjour, {user.firstName} !
                        </h1>
                        <p className="text-naaya-dark/60">
                            Membre depuis {new Date(user.createdAt).getFullYear()}
                        </p>
                    </div>
                    <div className="md:ml-auto">
                        <button
                            onClick={handleLogout}
                            className="text-sm font-semibold text-naaya-terracotta border border-naaya-terracotta/30 px-4 py-2 rounded-full hover:bg-naaya-terracotta hover:text-white transition-colors"
                        >
                            Se déconnecter
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Navigation Latérale (Desktop) / Menu (Mobile) */}
                    <nav className="bg-white rounded-2xl shadow-sm p-4 h-fit sticky top-24">
                        <ul className="space-y-1">
                            {navItems.map((item) => (
                                <li key={item.path}>
                                    <NavLink
                                        to={item.path}
                                        end={item.exact}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${isActive
                                                ? 'bg-naaya-sage/20 text-naaya-dark font-bold'
                                                : 'text-naaya-dark/70 hover:bg-naaya-cream hover:text-naaya-dark'
                                            }`
                                        }
                                    >
                                        <span className="text-xl">{item.icon === 'clock' ? '🕰️' : item.icon}</span>
                                        {item.label}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* Contenu Principal */}
                    <div className="md:col-span-3 bg-white rounded-3xl shadow-sm p-6 md:p-10 min-h-[500px]">
                        <Outlet />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccountLayout;
