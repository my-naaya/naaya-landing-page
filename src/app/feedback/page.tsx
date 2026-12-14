'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { submitFeedbackAction } from '@/actions/feedback';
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
            // Sauvegarde Cloud via Server Action sécurisée
            const result = await submitFeedbackAction({
                firstname: formData.firstname,
                email: formData.email,
                concept: formData.concept,
                easeOfUse: formData.easeOfUse,
                usageFrequency: formData.usageFrequency,
                reason: formData.reason,
                improvement: formData.improvement,
                firstReaction: formData.firstReaction,
                source: 'feedback_page',
            });

            if (!result.success) {
                throw new Error(result.error);
            }

            // Sauvegarde locale (optionnelle/cache)
            if (typeof window !== 'undefined') {
                window.localStorage.setItem('naaya_feedback', JSON.stringify(formData));
            }

            toast.dismiss();
            toast.success("Tout est bon ! Merci 💛");

            // Redirection instantanée au succès
            router.push('/feedback/success');
        } catch (error) {
            console.error("Erreur feedback :", error);
            toast.dismiss();
            toast.error("Oups... l'envoi a échoué. Vérifie ta connexion.");
            setIsSubmitting(false);
        }
    };

    // Progression simple basée sur le remplissage des champs
    const filledFields = Object.values(formData).filter((v) => v.trim() !== '').length;
    const progress = Math.round((filledFields / 8) * 100);

    return (
        <div className="min-h-screen bg-naaya-yellow font-body pb-24">
            {/* Header / Navigation bar */}
            <div className="bg-naaya-cream sticky top-0 z-10 shadow-sm">
                <div className="max-w-md mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/">
                        <div className="text-2xl font-bold text-naaya-terracotta flex items-center gap-2">
                            {/* Replace by actual logo if needed, using text for now to match screenshot "naaya" logo style */}
                            <span className="text-naaya-terracotta text-xl">naaya</span>
                        </div>
                    </Link>
                </div>
                {/* Progress bar */}
                <div className="w-full h-8 bg-naaya-yellow-200 flex items-center relative overflow-hidden">
                    <div
                        className="absolute left-0 top-0 bottom-0 bg-naaya-terracotta transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                    <div className="w-full text-center text-xs text-naaya-dark font-semibold relative z-10">
                        {Math.max(20, progress)}% Complété
                    </div>
                </div>
            </div>

            <div className="max-w-md mx-auto px-6 pt-8">
                <div className="text-center mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-naaya-dark mb-4">
                        Votre avis compte pour construire naaya ✨
                    </h1>
                    <p className="text-naaya-dark/80 text-sm md:text-base leading-relaxed">
                        Vous venez de découvrir naaya et les premières histoires de votre enfant. Prenez 1 minute pour nous dire ce que vous en pensez 🙏
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    {/* Top Section : Identification */}
                    <div className="bg-naaya-cream rounded-3xl p-6 shadow-sm">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-bold text-naaya-terracotta-dark">Prénom *</label>
                                <input
                                    type="text"
                                    value={formData.firstname}
                                    onChange={(e) => handleChange('firstname', e.target.value)}
                                    placeholder="Votre prénom"
                                    required
                                    className="w-full bg-white rounded-[12px] p-3 text-naaya-dark placeholder:text-naaya-muted border border-naaya-border shadow-sm focus:outline-none focus:ring-2 focus:ring-naaya-terracotta transition-shadow"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-sm font-bold text-naaya-terracotta-dark">Email *</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => handleChange('email', e.target.value)}
                                    placeholder="votre@email.com"
                                    required
                                    className="w-full bg-white rounded-[12px] p-3 text-naaya-dark placeholder:text-naaya-muted border border-naaya-border shadow-sm focus:outline-none focus:ring-2 focus:ring-naaya-terracotta transition-shadow"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Question 1 */}
                    <div className="bg-naaya-cream rounded-3xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-naaya-dark mb-4">Que pensez-vous du concept naaya ?</h2>
                        <div className="flex flex-col gap-3">
                            {['J\'adore', 'Intéressant', 'Mitigé', 'Pas convaincu'].map((option) => (
                                <label key={option} className="flex items-center gap-3 cursor-pointer group w-full">
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${formData.concept === option ? 'bg-naaya-terracotta' : 'bg-transparent border-2 border-naaya-neutral-400 group-hover:border-naaya-terracotta'}`}>
                                        {formData.concept === option && <div className="w-2 h-2 bg-naaya-cream rounded-full" />}
                                    </div>
                                    <input
                                        type="radio"
                                        name="concept"
                                        value={option}
                                        className="hidden"
                                        onChange={() => handleChange('concept', option)}
                                        required
                                    />
                                    <span className="text-naaya-dark">{option} {option === 'J\'adore' ? '🤩' : ''}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Question 2 */}
                    <div className="bg-naaya-cream rounded-3xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-naaya-dark mb-4">Avez-vous compris facilement comment utiliser naaya ?</h2>
                        <div className="flex flex-col gap-3">
                            {['Oui, très facilement', 'Facilement', 'Moyennement', 'Difficilement'].map((option) => (
                                <label key={option} className="flex items-center gap-3 cursor-pointer group w-full">
                                    <div className={`w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center transition-colors ${formData.easeOfUse === option ? 'bg-naaya-terracotta' : 'bg-transparent border-2 border-naaya-neutral-400 group-hover:border-naaya-terracotta'}`}>
                                        {formData.easeOfUse === option && <div className="w-2 h-2 bg-naaya-cream rounded-full" />}
                                    </div>
                                    <input
                                        type="radio"
                                        name="easeOfUse"
                                        value={option}
                                        className="hidden"
                                        onChange={() => handleChange('easeOfUse', option)}
                                        required
                                    />
                                    <span className="text-naaya-dark">{option}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Question 3 */}
                    <div className="bg-naaya-cream rounded-3xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-naaya-dark mb-4">Vous verriez-vous utiliser naaya avec votre enfant ?</h2>
                        <div className="flex flex-col gap-3">
                            {['Oui, régulièrement', 'Oui, de temps en temps', 'Peut-être', 'Non'].map((option) => (
                                <label key={option} className="flex items-center gap-3 cursor-pointer group w-full">
                                    <div className={`w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center transition-colors ${formData.usageFrequency === option ? 'bg-naaya-terracotta' : 'bg-transparent border-2 border-naaya-neutral-400 group-hover:border-naaya-terracotta'}`}>
                                        {formData.usageFrequency === option && <div className="w-2 h-2 bg-naaya-cream rounded-full" />}
                                    </div>
                                    <input
                                        type="radio"
                                        name="usageFrequency"
                                        value={option}
                                        className="hidden"
                                        onChange={() => handleChange('usageFrequency', option)}
                                        required
                                    />
                                    <span className="text-naaya-dark">{option}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Bottom Section */}

                    <div className="bg-naaya-cream rounded-3xl p-6 shadow-sm flex flex-col gap-6">

                        {/* Question 4 */}
                        <div>
                            <h2 className="text-base font-bold text-naaya-dark mb-2 leading-tight">Pourquoi avez-vous choisi cette histoire pour votre enfant ?</h2>
                            <textarea
                                value={formData.reason}
                                onChange={(e) => handleChange('reason', e.target.value)}
                                placeholder="Dites-nous ce qui vous a parlé..."
                                className="w-full bg-white rounded-xl p-4 text-naaya-dark placeholder:text-naaya-muted border border-naaya-border resize-none h-24 focus:outline-none focus:ring-2 focus:ring-naaya-terracotta transition-shadow"
                            />
                        </div>

                        <div>
                            <h2 className="text-base font-bold text-naaya-dark mb-2 leading-tight">Qu&apos;est-ce que nous devrions absolument améliorer ?</h2>
                            <textarea
                                value={formData.improvement}
                                onChange={(e) => handleChange('improvement', e.target.value)}
                                placeholder="Votre retour est précieux..."
                                className="w-full bg-white rounded-xl p-4 text-naaya-dark placeholder:text-naaya-muted border border-naaya-border resize-none h-24 focus:outline-none focus:ring-2 focus:ring-naaya-terracotta transition-shadow"
                            />
                        </div>

                        {/* Question 6 */}
                        <div>
                            <h2 className="text-base font-bold text-naaya-dark mb-2 leading-tight">Quelle a été votre première réaction en découvrant naaya ?</h2>
                            <textarea
                                value={formData.firstReaction}
                                onChange={(e) => handleChange('firstReaction', e.target.value)}
                                placeholder="Votre ressenti spontané..."
                                className="w-full bg-white rounded-xl p-4 text-naaya-dark placeholder:text-naaya-muted border border-naaya-border resize-none h-24 focus:outline-none focus:ring-2 focus:ring-naaya-terracotta transition-shadow"
                            />
                        </div>

                        <div className="mt-2 text-naaya-muted text-sm leading-relaxed">
                            <p>Merci beaucoup pour votre aide 💛</p>
                            <p>Vous participez directement à la création de naaya.</p>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting || !formData.firstname || !formData.email || !formData.concept || !formData.easeOfUse || !formData.usageFrequency}
                            className="w-full bg-naaya-terracotta hover:bg-naaya-terracotta-dark disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-colors mt-2 text-lg shadow-md flex items-center justify-center gap-2"
                        >
                            👉 Envoyer mon avis
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
