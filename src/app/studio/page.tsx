"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, UIMessage } from 'ai';
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";

export default function StudioPage() {
    const router = useRouter();
    const [input, setInput] = useState("");

    const transport = new DefaultChatTransport({
        api: "/api/generate-story",
    });

    const { messages, status, sendMessage } = useChat({
        transport,
        messages: [
            {
                id: "welcome-msg",
                role: "assistant",
                parts: [{ type: 'text', text: "Bonjour ! Je suis La Plume Magique. Quelle histoire souhaitez-vous créer pour votre enfant aujourd'hui ?" }]
            } as UIMessage
        ]
    });

    const isLoading = status === "streaming" || status === "submitted";

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;
        setEditedStory("");
        setIsEditing(false);
        sendMessage({ text: input });
        setInput("");
    };

    const [editedStory, setEditedStory] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Faire défiler automatiquement le chat vers le bas
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Réinitialiser l'édition lors d'une nouvelle génération (plus nécessaire via useEffect car géré dans handleSubmit)

    // Récupérer le contenu de la dernière réponse de l'IA (ou l'édition en cours)
    const lastAssistantMessage = (messages.filter(m => m.role === "assistant").pop()?.parts?.find(p => p.type === 'text') as { type: 'text', text: string } | undefined)?.text || "";
    const currentStory = isEditing || editedStory ? editedStory : lastAssistantMessage;

    const handleSaveAndContinue = () => {
        const finalStory = currentStory.trim();
        if (finalStory) {
            localStorage.setItem("naaya_studio_story", finalStory);
            router.push("/studio/enregistrement");
        }
    };

    const handleToggleEdit = () => {
        if (isEditing) {
            // Fin de l'édition
            setIsEditing(false);
        } else {
            // Début de l'édition : on charge le texte de l'IA dans l'état édité s'il est vide
            if (!editedStory) {
                setEditedStory(lastAssistantMessage);
            }
            setIsEditing(true);
        }
    };

    return (
        <div className="flex-grow flex justify-center pb-8 px-4 md:px-6 bg-naaya-cream text-slate-900 font-display">
            <div className="w-full max-w-[1200px] flex flex-col lg:flex-row gap-6 h-full min-h-[calc(100vh-100px)]">

                {/* Colonne Gauche : Interface de Chat (40%) */}
                <div className="lg:w-[40%] flex flex-col gap-4 h-full relative">
                    <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-4 flex flex-col h-[600px] lg:h-full border border-stone-200 shadow-sm">

                        {/* En-tête du Chat */}
                        <div className="flex items-center gap-3 pb-4 border-b border-stone-200/50 mb-2">
                            <div className="p-2 bg-naaya-terracotta/10 rounded-lg text-naaya-terracotta">
                                <span className="material-symbols-outlined">magic_button</span>
                            </div>
                            <div>
                                <h2 className="font-bold text-lg">L&apos;assistant créatif</h2>
                                <p className="text-xs text-stone-500">Décrivez l&apos;histoire de vos rêves</p>
                            </div>
                        </div>

                        {/* Zone des messages */}
                        <div className="flex-grow overflow-y-auto pr-2 space-y-4 py-2 custom-scrollbar">
                            {messages.map((m) => (
                                <div key={m.id} className={`flex ${m.role === 'user' ? 'items-end justify-end' : 'items-start'} gap-3`}>
                                    {m.role === 'assistant' && (
                                        <div className="w-8 h-8 rounded-full bg-naaya-terracotta/20 flex items-center justify-center flex-shrink-0 text-naaya-terracotta">
                                            <span className="material-symbols-outlined text-sm">smart_toy</span>
                                        </div>
                                    )}

                                    <div className={`px-4 py-3 shadow-sm max-w-[90%] text-sm ${m.role === 'user'
                                        ? 'bg-naaya-green text-white rounded-2xl rounded-br-none'
                                        : 'bg-naaya-yellow text-slate-900 rounded-2xl rounded-tl-none font-medium'
                                        }`}>
                                        {m.parts.map((part, index) => (
                                            part.type === 'text' && <p key={index}>{part.text}</p>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {/* Animation chargement */}
                            {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-full bg-naaya-terracotta/20 flex items-center justify-center flex-shrink-0 text-naaya-terracotta">
                                        <span className="material-symbols-outlined text-sm">smart_toy</span>
                                    </div>
                                    <div className="bg-naaya-yellow text-slate-900 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm max-w-[90%]">
                                        <div className="flex gap-1 items-center h-5">
                                            <div className="w-1.5 h-1.5 bg-slate-900/40 rounded-full animate-bounce"></div>
                                            <div className="w-1.5 h-1.5 bg-slate-900/40 rounded-full animate-bounce delay-100"></div>
                                            <div className="w-1.5 h-1.5 bg-slate-900/40 rounded-full animate-bounce delay-200"></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Zone de saisie */}
                        <div className="mt-4 pt-4 border-t border-stone-200/50">
                            <form onSubmit={handleSubmit}>
                                <div className="relative">
                                    <textarea
                                        value={input}
                                        onChange={handleInputChange}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSubmit(e);
                                            }
                                        }}
                                        className="w-full bg-white border border-stone-200 rounded-xl px-4 py-3 pr-12 text-sm focus:ring-2 focus:ring-naaya-terracotta focus:border-transparent resize-none h-24 shadow-inner"
                                        placeholder="Ajouter des détails..."
                                    />
                                    {/* Option microphone fictive pour l'intégration design */}
                                    <button type="button" className="absolute bottom-3 right-3 p-2 bg-stone-100 hover:bg-stone-200 rounded-lg text-stone-500 transition-colors">
                                        <span className="material-symbols-outlined text-xl">mic</span>
                                    </button>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading || !input.trim()}
                                    className="w-full mt-3 flex items-center justify-center gap-2 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span className="material-symbols-outlined">draw</span>
                                    Générer l&apos;histoire
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Colonne Droite : Éditeur du script (60%) */}
                <div className="lg:w-[60%] flex flex-col h-full relative">
                    <div className="bg-white rounded-2xl shadow-xl flex-grow overflow-hidden flex flex-col relative border border-stone-100">

                        {/* Texture papier en fond */}
                        <div
                            className="absolute inset-0 opacity-[0.03] pointer-events-none bg-repeat z-0"
                            style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBF5FQQtTXXYSPkRzEiz-QttLGKAqrpdmAJmEG_JiBBNXcxd-voXRcMECZecnoMt9R7FyPHNZowkXKcykUWIo6wp5DNuQTz-_GbA8u6vu5PIrNJPGxduWqe32U2jgQZpll6QRxKupiIVPIJLqa0dMYujXeQU73GNJSjztNOUsllEJ5qeJkem_6t19dgZduWfmM4JDC_o2kWKT1HrwJNHpf13GdEOZQLWDnjm7S7yc0OxQk_jHUZv1E-QnAzpoHnjIEV-2LQ8tsjIZ-a")' }}
                        />

                        {/* En-tête de l'éditeur */}
                        <div className="relative z-10 px-8 py-6 border-b border-stone-100 flex justify-between items-center bg-white">
                            <div>
                                <h3 className="font-quicksand font-bold text-2xl text-naaya-terracotta mb-1">
                                    Histoire générée
                                </h3>
                                <div className="flex gap-2 text-xs text-stone-400 font-medium uppercase tracking-wide">
                                    <span>Assistant intelligent</span>
                                    <span>•</span>
                                    <span>Modifiable</span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => navigator.clipboard.writeText(currentStory)}
                                    className="p-2 hover:bg-stone-100 rounded-lg text-stone-400 hover:text-naaya-terracotta transition-colors"
                                    title="Copier le texte"
                                >
                                    <span className="material-symbols-outlined">content_copy</span>
                                </button>
                                <button
                                    onClick={handleToggleEdit}
                                    className={`p-2 rounded-lg transition-colors flex items-center gap-1 text-sm font-bold ${isEditing ? 'bg-naaya-terracotta/10 text-naaya-terracotta' : 'hover:bg-stone-100 text-stone-400 hover:text-naaya-terracotta'}`}
                                    title={isEditing ? "Aperçu de l'histoire" : "Modifier le texte"}
                                >
                                    <span className="material-symbols-outlined">
                                        {isEditing ? 'visibility' : 'edit'}
                                    </span>
                                    {isEditing ? 'Aperçu' : 'Modifier'}
                                </button>
                            </div>
                        </div>

                        {/* Contenu de l'éditeur */}
                        <div className="relative z-10 p-8 md:p-12 overflow-y-auto flex-grow bg-white">
                            {isEditing ? (
                                <textarea
                                    value={editedStory}
                                    onChange={(e) => setEditedStory(e.target.value)}
                                    className="w-full h-full min-h-[400px] border-none focus:ring-0 resize-none font-quicksand text-lg leading-loose text-slate-800 bg-transparent"
                                    placeholder="Apportez vos modifications ici..."
                                />
                            ) : (
                                <article className="prose max-w-none font-quicksand text-lg leading-loose text-slate-800 marker:text-naaya-terracotta">
                                    {currentStory ? (
                                        <ReactMarkdown
                                            components={{
                                                strong: ({ ...props }) => <span className="bg-naaya-terracotta/10 px-1 rounded text-naaya-terracotta font-bold" {...props} />,
                                                p: ({ ...props }) => <p className="mb-4" {...props} />
                                            }}
                                        >
                                            {currentStory}
                                        </ReactMarkdown>
                                    ) : (
                                        <div className="text-stone-400 italic text-center mt-20">
                                            L&apos;histoire apparaîtra ici au fur et à mesure que La Plume Magique l&apos;écrira...
                                        </div>
                                    )}
                                    {isLoading && (
                                        <span className="inline-block w-0.5 h-6 bg-naaya-terracotta animate-pulse align-middle ml-1"></span>
                                    )}
                                </article>
                            )}
                        </div>
                    </div>

                    {/* Bouton d'action principal */}
                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={handleSaveAndContinue}
                            disabled={!currentStory || isLoading}
                            className="group flex items-center gap-3 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg shadow-orange-200/50 transition-all hover:translate-y-[-2px] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        >
                            <span>Utiliser ce texte pour mon enregistrement</span>
                            <div className="bg-white/20 p-1 rounded-full group-hover:bg-white/30 transition-colors">
                                <span className="material-symbols-outlined block">arrow_forward</span>
                            </div>
                        </button>
                    </div>

                </div>
            </div>

            {/* Scrollbar sur-mesure pour que ça matche l'intégration HTMl */}
            <style dangerouslySetInnerHTML={{
                __html: `
        .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(120, 113, 108, 0.2); 
            border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(120, 113, 108, 0.4); 
        }
      `}} />
        </div>
    );
}
