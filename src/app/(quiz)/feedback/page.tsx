'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';

export default function FeedbackPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        firstname: '',
        email: '',
        concept: '',
        easeOfUse: '',
        usageFrequency: '',
        reason: '',
        improvement: '',
        firstReaction: '',
    });

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        toast.loading("Envoi de votre avis...");
        
        try {
            // Sauvegarde Cloud (Firestore) avec tri alphabétique pour la console Firebase
            await addDoc(collection(db, 'salon_feedback_2026'), {
                '01_prenom': formData.firstname,
                '02_email': formData.email,
                '03_concept': formData.concept,
                '04_facilite_utilisation': formData.easeOfUse,
                '05_frequence_utilisation': formData.usageFrequency,
                '06_choix_histoire': formData.reason,
                '07_amelioration': formData.improvement,
                '08_premiere_reaction': formData.firstReaction,
                source: 'feedback_page',
                submittedAt: serverTimestamp(),
            });

            // Sauvegarde locale (optionnelle/cache)
            if (typeof window !== 'undefined') {
                window.localStorage.setItem('naaya_feedback', JSON.stringify(formData));
            }

            toast.dismiss();
            toast.success("Tout est bon ! Merci 💛");

            // Redirection instantanée au succès
            router.push('/feedback/success');
        } catch (error) {
            console.error("Erreur Firestore :", error);
            toast.dismiss();
            toast.error("Oups... l'envoi a échoué. Vérifie ta connexion.");
            setIsSubmitting(false);
        }
    };

    // Progression simple basée sur le remplissage des champs
    const filledFields = Object.values(formData).filter((v) => v.trim() !== '').length;
    const progress = Math.round((filledFields / 8) * 100);

    return (
        <div className="min-h-screen bg-[#F6DEAE] font-quicksand pb-24">
            {/* Header / Navigation bar */}
            <div className="bg-[#FFF8E7] sticky top-0 z-10 shadow-sm">
                <div className="max-w-md mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/">
                        <div className="text-2xl font-bold text-[#E94E16] flex items-center gap-2">
                           {/* Replace by actual logo if needed, using text for now to match screenshot "naaya" logo style */}
                           <span className="text-[#E94E16] text-xl">naaya</span>
                        </div>
                    </Link>
                </div>
                {/* Progress bar */}
                <div className="w-full h-8 bg-[#F0E0CA] flex items-center relative overflow-hidden">
                    <div 
                        className="absolute left-0 top-0 bottom-0 bg-[#E94E16] transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                    <div className="w-full text-center text-xs text-[#5C4D3C] font-semibold relative z-10">
                        {Math.max(20, progress)}% Complété
                    </div>
                </div>
            </div>

            <div className="max-w-md mx-auto px-6 pt-8">
                <div className="text-center mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-[#3D3224] mb-4">
                        Votre avis compte pour construire naaya ✨
                    </h1>
                    <p className="text-[#5C4D3C] text-sm md:text-base leading-relaxed">
                        Vous venez de découvrir naaya et les premières histoires de votre enfant. Prenez 1 minute pour nous dire ce que vous en pensez 🙏
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    {/* Top Section : Identification */}
                    <div className="bg-[#FFF8E7] rounded-3xl p-6 shadow-sm">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-bold text-[#e94e16]">Prénom *</label>
                                <input 
                                    type="text"
                                    value={formData.firstname}
                                    onChange={(e) => handleChange('firstname', e.target.value)}
                                    placeholder="Votre prénom"
                                    required
                                    className="w-full bg-[#FFFCE8] rounded-[12px] p-3 text-[#5C4D3C] placeholder-[#A89A86] border-none shadow-sm focus:outline-none focus:ring-2 focus:ring-[#e94e16] transition-shadow"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-bold text-[#e94e16]">Email *</label>
                                <input 
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => handleChange('email', e.target.value)}
                                    placeholder="votre@email.com"
                                    required
                                    className="w-full bg-[#FFFCE8] rounded-[12px] p-3 text-[#5C4D3C] placeholder-[#A89A86] border-none shadow-sm focus:outline-none focus:ring-2 focus:ring-[#e94e16] transition-shadow"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Question 1 */}
                    <div className="bg-[#FFF8E7] rounded-3xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-[#3D3224] mb-4">Que pensez-vous du concept naaya ?</h2>
                        <div className="flex flex-col gap-3">
                            {['J\'adore', 'Intéressant', 'Mitigé', 'Pas convaincu'].map((option) => (
                                <label key={option} className="flex items-center gap-3 cursor-pointer group w-full">
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${formData.concept === option ? 'bg-[#E94E16]' : 'bg-transparent border-2 border-[#D4C3A3] group-hover:border-[#E94E16]'}`}>
                                        {formData.concept === option && <div className="w-2 h-2 bg-[#FFF8E7] rounded-full" />}
                                    </div>
                                    <input 
                                        type="radio" 
                                        name="concept" 
                                        value={option} 
                                        className="hidden" 
                                        onChange={() => handleChange('concept', option)}
                                        required 
                                    />
                                    <span className="text-[#5C4D3C]">{option} {option === 'J\'adore' ? '🤩' : ''}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Question 2 */}
                    <div className="bg-[#FFF8E7] rounded-3xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-[#3D3224] mb-4">Avez-vous compris facilement comment utiliser naaya ?</h2>
                        <div className="flex flex-col gap-3">
                            {['Oui, très facilement', 'Facilement', 'Moyennement', 'Difficilement'].map((option) => (
                                <label key={option} className="flex items-center gap-3 cursor-pointer group w-full">
                                    <div className={`w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center transition-colors ${formData.easeOfUse === option ? 'bg-[#E94E16]' : 'bg-transparent border-2 border-[#D4C3A3] group-hover:border-[#E94E16]'}`}>
                                        {formData.easeOfUse === option && <div className="w-2 h-2 bg-[#FFF8E7] rounded-full" />}
                                    </div>
                                    <input 
                                        type="radio" 
                                        name="easeOfUse" 
                                        value={option} 
                                        className="hidden" 
                                        onChange={() => handleChange('easeOfUse', option)}
                                        required 
                                    />
                                    <span className="text-[#5C4D3C]">{option}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Question 3 */}
                    <div className="bg-[#FFF8E7] rounded-3xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-[#3D3224] mb-4">Vous verriez-vous utiliser naaya avec votre enfant ?</h2>
                        <div className="flex flex-col gap-3">
                            {['Oui, régulièrement', 'Oui, de temps en temps', 'Peut-être', 'Non'].map((option) => (
                                <label key={option} className="flex items-center gap-3 cursor-pointer group w-full">
                                    <div className={`w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center transition-colors ${formData.usageFrequency === option ? 'bg-[#E94E16]' : 'bg-transparent border-2 border-[#D4C3A3] group-hover:border-[#E94E16]'}`}>
                                        {formData.usageFrequency === option && <div className="w-2 h-2 bg-[#FFF8E7] rounded-full" />}
                                    </div>
                                    <input 
                                        type="radio" 
                                        name="usageFrequency" 
                                        value={option} 
                                        className="hidden" 
                                        onChange={() => handleChange('usageFrequency', option)}
                                        required 
                                    />
                                    <span className="text-[#5C4D3C]">{option}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Bottom Section */}

                    <div className="bg-[#FFF8E7] rounded-3xl p-6 shadow-sm flex flex-col gap-6">
                        
                        {/* Question 4 */}
                        <div>
                            <h2 className="text-base font-bold text-[#3D3224] mb-2 leading-tight">Pourquoi avez-vous choisi cette histoire pour votre enfant ?</h2>
                            <textarea 
                                value={formData.reason}
                                onChange={(e) => handleChange('reason', e.target.value)}
                                placeholder="Dites-nous ce qui vous a parlé..."
                                className="w-full bg-[#FFFDF8] rounded-xl p-4 text-[#5C4D3C] placeholder-[#A89A86] resize-none h-24 focus:outline-none focus:ring-2 focus:ring-[#E94E16] focus:ring-opacity-50 transition-shadow"
                            />
                        </div>

                        <div>
                            <h2 className="text-base font-bold text-[#3D3224] mb-2 leading-tight">Qu&apos;est-ce que nous devrions absolument améliorer ?</h2>
                            <textarea 
                                value={formData.improvement}
                                onChange={(e) => handleChange('improvement', e.target.value)}
                                placeholder="Votre retour est précieux..."
                                className="w-full bg-[#FFFDF8] rounded-xl p-4 text-[#5C4D3C] placeholder-[#A89A86] resize-none h-24 focus:outline-none focus:ring-2 focus:ring-[#E94E16] focus:ring-opacity-50 transition-shadow"
                            />
                        </div>

                        {/* Question 6 */}
                        <div>
                            <h2 className="text-base font-bold text-[#3D3224] mb-2 leading-tight">Quelle a été votre première réaction en découvrant naaya ?</h2>
                            <textarea 
                                value={formData.firstReaction}
                                onChange={(e) => handleChange('firstReaction', e.target.value)}
                                placeholder="Votre ressenti spontané..."
                                className="w-full bg-[#FFFDF8] rounded-xl p-4 text-[#5C4D3C] placeholder-[#A89A86] resize-none h-24 focus:outline-none focus:ring-2 focus:ring-[#E94E16] focus:ring-opacity-50 transition-shadow"
                            />
                        </div>

                        <div className="mt-2 text-[#5C4D3C] text-sm leading-relaxed">
                            <p>Merci beaucoup pour votre aide 💛</p>
                            <p>Vous participez directement à la création de naaya.</p>
                        </div>
                        
                        <button 
                            type="submit" 
                            disabled={isSubmitting || !formData.firstname || !formData.email || !formData.concept || !formData.easeOfUse || !formData.usageFrequency}
                            className="w-full bg-[#E94E16] hover:bg-[#D4410D] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-colors mt-2 text-lg shadow-md flex items-center justify-center gap-2"
                        >
                            👉 Envoyer mon avis
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
