import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, googleProvider } from '../../services/firebase';
import { signInWithPopup } from 'firebase/auth';

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();

    const handleGoogleLogin = async () => {
        try {
            // Note: En mode dev/preview, assurez-vous que votre config Firebase est valide
            const result = await signInWithPopup(auth, googleProvider);
            console.log("Connecté avec Google:", result.user);

            // Le trigger Cloud Function 'onUserCreated' s'occupe de sync Brevo
            // On redirige vers le tableau de bord
            navigate('/compte');
        } catch (error: any) {
            console.error("Erreur login Google:", error);
            if (error.code === 'auth/configuration-not-found' || error.code === 'auth/api-key-not-valid') {
                alert("Erreur de configuration Firebase: Les clés API dans services/firebase.ts sont des placeholders. Remplacez-les par les vraies clés.");
            } else {
                alert("Erreur lors de la connexion Google. Voir la console pour les détails.");
            }
        }
    };
    return (
        <div className="min-h-screen bg-naaya-cream flex items-center justify-center px-4 py-20">
            <div className="bg-white max-w-md w-full p-8 md:p-10 rounded-3xl shadow-xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-naaya-dark font-sans mb-2">Bienvenue chez naaya</h1>
                    <p className="text-naaya-dark/60">Créez votre compte pour rejoindre l'aventure</p>
                </div>

                <div className="space-y-6">
                    {/* BOUTON GOOGLE SIGN-IN */}
                    <button
                        onClick={handleGoogleLogin}
                        className="w-full bg-white text-naaya-dark border border-naaya-dark/10 py-4 rounded-xl font-bold hover:bg-gray-50 transition-colors shadow-sm flex items-center justify-center gap-3 relative overflow-hidden"
                    >
                        <img
                            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                            alt="Google"
                            className="w-6 h-6"
                        />
                        <span>S'inscrire avec Google</span>
                    </button>

                    <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-gray-200"></div>
                        <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">ou avec un email</span>
                        <div className="flex-grow border-t border-gray-200"></div>
                    </div>

                    <form className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-naaya-dark mb-2">Prénom</label>
                                <input type="text" className="w-full px-4 py-3 rounded-xl border border-naaya-cream bg-naaya-cream/10 focus:border-naaya-terracotta focus:outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-naaya-dark mb-2">Nom</label>
                                <input type="text" className="w-full px-4 py-3 rounded-xl border border-naaya-cream bg-naaya-cream/10 focus:border-naaya-terracotta focus:outline-none" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-naaya-dark mb-2">Email</label>
                            <input type="email" className="w-full px-4 py-3 rounded-xl border border-naaya-cream bg-naaya-cream/10 focus:border-naaya-terracotta focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-naaya-dark mb-2">Mot de passe</label>
                            <input type="password" className="w-full px-4 py-3 rounded-xl border border-naaya-cream bg-naaya-cream/10 focus:border-naaya-terracotta focus:outline-none" />
                        </div>

                        <button
                            type="button"
                            onClick={() => alert("L'inscription classique par email sera activée prochainement.")}
                            className="w-full bg-naaya-dark text-naaya-cream py-4 rounded-xl font-bold hover:bg-black transition-colors shadow-lg"
                        >
                            Créer mon compte
                        </button>
                    </form>
                </div>

                <div className="mt-8 text-center text-sm text-naaya-dark/60">
                    Déjà un compte ? <Link to="/connexion" className="text-naaya-terracotta font-bold hover:underline">Se connecter</Link>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
