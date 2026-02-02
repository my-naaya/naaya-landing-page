import React from 'react';
import { MOCK_USER } from '../../data/mockUser';

const HistoryTab: React.FC = () => {
    const history = MOCK_USER.history;

    return (
        <div className="space-y-6">
            <div className="border-b border-naaya-cream pb-4">
                <h2 className="text-2xl font-bold text-naaya-dark font-sans">Historique d'Activité</h2>
                <p className="text-naaya-dark/50">Journal complet de votre compte.</p>
            </div>

            <div className="relative border-l-2 border-naaya-cream ml-3 space-y-8 py-4">
                {history.map((event) => (
                    <div key={event.id} className="ml-8 relative">
                        {/* Timeline dot */}
                        <div className="absolute -left-[43px] w-8 h-8 bg-white border-2 border-naaya-terracotta rounded-full flex items-center justify-center text-sm z-10">
                            {event.icon}
                        </div>

                        <div className="bg-naaya-cream/10 p-4 rounded-xl hover:bg-naaya-cream/30 transition-colors">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                                <h4 className="font-bold text-naaya-dark">{event.description}</h4>
                                <span className="text-xs font-mono text-naaya-dark/40 bg-white px-2 py-1 rounded border border-naaya-cream">
                                    {new Date(event.date).toLocaleString()}
                                </span>
                            </div>
                            {event.details && (
                                <p className="text-sm text-naaya-dark/60">
                                    {event.details}
                                </p>
                            )}
                            <div className="mt-2">
                                <span className="text-[10px] uppercase font-bold tracking-wider text-naaya-terracotta/60">
                                    {event.type}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HistoryTab;
