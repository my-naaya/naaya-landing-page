import React from 'react';
import Image from 'next/image';

interface Story {
    title: string;
    imageAlt: string;
}

const stories: Story[] = [
    { title: "Le Petit Prince", imageAlt: "Hand drawn illustration of the little prince" },
    { title: "Le Voyage Lunaire", imageAlt: "Full moon over quiet pine forest" },
    { title: "Les Secrets de la Forêt", imageAlt: "Deep lush green forest with sun rays" },
    { title: "L'Oiseau Bleu", imageAlt: "Beautiful blue exotic bird on branch" },
    { title: "Mission Mars", imageAlt: "Red rocky landscape of Mars planet" },
    { title: "Le Dragon Gentil", imageAlt: "Cute illustration of a friendly dragon" },
];

function PlaceholderImage() {
    return (
        <div className="w-full h-full bg-gray-200 flex flex-col items-center justify-center text-gray-400">
            <span className="material-symbols-outlined text-4xl mb-2">image</span>
            <span className="text-xs font-medium">Image à venir</span>
        </div>
    );
}

export default function StoriesGrid() {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {stories.map((story, index) => (
                <div key={index} className="flex flex-col bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="aspect-square w-full rounded-lg bg-gray-100 mb-4 overflow-hidden relative">
                        <PlaceholderImage />
                    </div>
                    <div className="flex flex-col gap-4">
                        <h4 className="text-lg font-bold text-naaya-dark truncate font-quicksand">{story.title}</h4>
                        <button className="w-full bg-[#f4f1f0] hover:bg-primary hover:text-white text-naaya-dark py-3 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-2">
                            <span className="material-symbols-outlined text-base">add_box</span>
                            Ajouter à la boîte
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
