import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const LoginPage: React.FC = () => {
    const navigate = useNavigate();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // Simulation login
        navigate('/compte');
    };

    return (
        <div className="min-h-screen bg-naaya-cream flex items-center justify-center px-4 py-20">
            <div className="bg-white max-w-md w-full p-8 md:p-10 rounded-3xl shadow-xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-naaya-dark font-heading mb-2">Content de vous revoir !</h1>
                    <p className="text-naaya-dark/60">Connectez-vous à votre espace naaya</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-naaya-dark mb-2">Email</label>
                        <input
                            type="email"
                            defaultValue="sophie.m@example.com"
                            className="w-full px-4 py-3 rounded-xl border border-naaya-cream bg-naaya-cream/10 focus:border-naaya-terracotta focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-naaya-dark mb-2">Mot de passe</label>
                        <input
                            type="password"
                            defaultValue="password123"
                            className="w-full px-4 py-3 rounded-xl border border-naaya-cream bg-naaya-cream/10 focus:border-naaya-terracotta focus:outline-none"
                        />
                        <div className="text-right mt-1">
                            <Link to="#" className="text-xs text-naaya-terracotta hover:underline">Mot de passe oublié ?</Link>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-naaya-terracotta text-white py-4 rounded-xl font-bold hover:bg-naaya-terracotta-light transition-colors shadow-lg hover:shadow-xl font-heading"
                    >
                        Se connecter
                    </button>
                </form>

                <div className="mt-8 text-center text-sm text-naaya-dark/60">
                    Pas encore de compte ? <Link to="/inscription" className="text-naaya-terracotta font-bold hover:underline">Créer un compte</Link>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
