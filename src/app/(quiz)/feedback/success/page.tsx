'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../../../lib/firebase';

export default function FeedbackSuccessPage() {
    // const router = useRouter(); // Non utilisé actuellement
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

    useEffect(() => {
        // Le traitement se fait uniquement côté client
        const saveFeedback = async () => {
            try {
                const storedData = window.localStorage.getItem('naaya_feedback');
                
                if (storedData) {
                    const parsedData = JSON.parse(storedData);
                    
                    // Ajout d'une timestamp
                    const dataToSave = {
                        ...parsedData,
                        createdAt: new Date(),
                    };

                    // Envoi vers Firestore (collection publique en écriture)
                    await addDoc(collection(db, 'salon_feedback_2026'), dataToSave);
                    
                    // Nettoyage
                    window.localStorage.removeItem('naaya_feedback');
                    setStatus('success');
                } else {
                    // Pas de donnée trouvée (accès direct à la page sans form)
                    setStatus('success');
                }
            } catch (error) {
                console.error("Erreur lors de l'enregistrement du feedback:", error);
                setStatus('error');
            }
        };

        saveFeedback();
    }, []);

    return (
        <div className="min-h-screen bg-[#F6DEAE] flex items-center justify-center font-quicksand p-6">
            <div className="bg-[#FFF8E7] rounded-[32px] p-8 md:p-12 w-full max-w-sm text-center shadow-lg transform transition-all">
                {/* Logo or subtle heading */}
                <div className="flex items-center justify-center gap-2 mb-8 text-[#E94E16]">
                    <span className="text-xl font-bold">naaya</span>
                </div>

                {/* Checkmark icon with sparkles */}
                <div className="flex justify-center mb-8 relative">
                    <div className="text-6xl animate-bounce-short">
                        ✅
                    </div>
                    {/* Sparkles styling - CSS based or simple emojis */}
                    <div className="absolute top-0 right-1/4 text-2xl animate-pulse delay-75">✨</div>
                    <div className="absolute bottom-0 left-1/4 text-xl animate-pulse delay-150">✨</div>
                </div>

                <h1 className="text-3xl font-bold text-[#3D3224] mb-2 leading-tight">
                    Merci pour<br/>votre retour 💛
                </h1>
                
                {status === 'loading' && (
                    <p className="text-sm text-[#A89A86] mt-4 mb-4">Enregistrement en cours...</p>
                )}
                
                {status === 'error' && (
                    <p className="text-sm text-red-500 mt-4 mb-4">Une erreur est survenue, mais merci quand même !</p>
                )}

                <div className="mt-10">
                    <Link href="/">
                        <button className="bg-[#E94E16] hover:bg-[#D4410D] text-white font-bold py-3 px-8 rounded-full transition-colors shadow-md text-sm">
                            Retour aux histoires
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
