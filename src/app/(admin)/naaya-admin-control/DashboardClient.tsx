"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lock, LayoutDashboard, Wand2, Package, ShoppingBag, Users, BarChart3, AlertTriangle, TrendingUp, TrendingDown, Coins, Activity, Headphones, ShieldAlert } from 'lucide-react';
import StoryFactory from './StoryFactory';
import OrdersTab from './OrdersTab';
import InventoryTab from './InventoryTab';
import CustomersTab from './CustomersTab';
import PaymentAnomaliesTab from './PaymentAnomaliesTab';
import { useDashboardStats } from '@/lib/firebase/admin-stats';
import { Skeleton } from '@/components/ui/skeleton';
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';

const COLORS = ['#e96652', '#3c3c3b', '#4476b3', '#469c4b', '#00a4d8', '#f8cc5f']; // Palette identitaire naaya

export default function DashboardClient({ adminPasswordHash }: { adminPasswordHash: string }) {
    const [password, setPassword] = useState('');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'dashboard' | 'storyFactory' | 'orders' | 'inventory' | 'customers' | 'anomalies'>('dashboard');
    const [triggerReload, setTriggerReload] = useState(0);
    const stats = useDashboardStats(triggerReload);
    const hashPassword = async (pwd: string) => {
        const encoder = new TextEncoder();
        const data = encoder.encode(pwd);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        const inputHash = await hashPassword(password);
        
        if (adminPasswordHash && inputHash === adminPasswordHash) {
            // Forcer le rafraîchissement du jeton d'authentification pour récupérer les Custom Claims (admin == true)
            try {
                const { auth } = await import('@/lib/firebase');
                if (auth?.currentUser) {
                    console.info("[Dashboard Admin] Rafraîchissement du token ID Firebase pour récupérer les claims...");
                    await auth.currentUser.getIdToken(true);
                }
            } catch (err) {
                console.error("[Dashboard Admin] Erreur lors du rafraîchissement du token :", err);
            }
            setIsAuthenticated(true);
            setTriggerReload(prev => prev + 1);
        } else {
            setError('Mot de passe incorrect.');
        }
        setLoading(false);
    };

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-naaya-green flex items-center justify-center p-4">
                <Card className="w-full max-w-md border-none shadow-2xl">
                    <CardHeader className="text-center space-y-4">
                        <div className="mx-auto bg-naaya-terracotta/10 w-16 h-16 rounded-full flex items-center justify-center">
                            <Lock className="w-8 h-8 text-naaya-terracotta" />
                        </div>
                        <CardTitle className="text-2xl font-bold font-heading text-naaya-dark">naaya Operations</CardTitle>
                        <CardDescription>Zone sécurisée. Saisissez le mot de passe pour y accéder.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {!adminPasswordHash && (
                            <Alert variant="destructive" className="mb-4">
                                <AlertTriangle className="h-4 w-4" />
                                <AlertTitle>Configuration Incomplète</AlertTitle>
                                <AlertDescription>
                                    La clé de sécurité administrateur n'a pas été injectée lors de la compilation du site. L'accès est verrouillé par sécurité.
                                </AlertDescription>
                            </Alert>
                        )}
                        <form onSubmit={handleLogin} className="space-y-4">
                            <Input
                                type="password"
                                placeholder="Mot de passe confidentiel"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full h-12 text-lg"
                                autoFocus
                            />
                            {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
                            <Button type="submit" className="w-full h-12 bg-naaya-terracotta hover:bg-[#cb420f] text-white font-bold" disabled={loading}>
                                {loading ? 'Vérification...' : 'Déverrouiller le Dashboard'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-[#FDFDFB] font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-100 flex flex-col py-8 shadow-sm">
                <div className="flex items-center gap-3 mb-10 px-6">
                    <div className="w-10 h-10 bg-naaya-terracotta text-white rounded-[10px] flex items-center justify-center font-heading font-black text-2xl relative overflow-hidden shrink-0 shadow-md">
                       <span className="relative z-10">n</span>
                       <div className="absolute -top-1 -left-1 w-4 h-4 bg-yellow-400 rounded-full blur-[2px]"></div>
                       <div className="absolute bottom-1 right-1 w-3 h-3 bg-white/30 rounded-full"></div>
                    </div>
                    <span className="font-heading font-bold tracking-tight text-3xl text-naaya-dark">naaya</span>
                </div>

                <nav className="flex-1 w-full px-3 space-y-1">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                            activeTab === 'dashboard' ? 'bg-[#FFF2EE] text-naaya-terracotta' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                        <LayoutDashboard className="w-5 h-5" />
                        Tableau de bord
                    </button>
                    <button
                        onClick={() => setActiveTab('storyFactory')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                            activeTab === 'storyFactory' ? 'bg-[#FFF2EE] text-naaya-terracotta' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                        <Wand2 className="w-5 h-5" />
                        Atelier des histoires
                    </button>
                    
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm mt-4 ${
                            activeTab === 'orders' ? 'bg-[#FFF2EE] text-naaya-terracotta' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                        <ShoppingBag className="w-5 h-5" />
                        Commandes
                    </button>
                    <button
                        onClick={() => setActiveTab('inventory')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                            activeTab === 'inventory' ? 'bg-[#FFF2EE] text-naaya-terracotta' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                        <Package className="w-5 h-5" />
                        Inventaire
                    </button>
                    <button
                        onClick={() => setActiveTab('customers')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                            activeTab === 'customers' ? 'bg-[#FFF2EE] text-naaya-terracotta' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                        <Users className="w-5 h-5" />
                        Clients
                    </button>
                    <button
                        onClick={() => setActiveTab('anomalies')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm mt-4 ${
                            activeTab === 'anomalies' ? 'bg-rose-50 text-rose-700' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                        <ShieldAlert className="w-5 h-5 text-rose-600" />
                        Anomalies de paiement
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto p-8 lg:p-10">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-heading font-bold text-gray-800 tracking-tight">
                        {activeTab === 'dashboard' ? 'Bonjour, Équipe naaya' :
                         activeTab === 'storyFactory' ? 'Atelier des histoires' :
                         activeTab === 'orders' ? 'Commandes' :
                         activeTab === 'inventory' ? 'Inventaire' :
                         activeTab === 'customers' ? 'Clients' :
                         'Anomalies de paiement'}
                    </h1>
                    <div className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-600 font-medium shadow-sm flex items-center gap-2">
                        📅 {new Date().toLocaleDateString('fr-FR', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                </header>

                {activeTab === 'dashboard' ? (
                    <div className="space-y-6">
                        {/* KPIs */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                            <Card className="bg-[#FFEDD5] border-none shadow-sm h-32 flex flex-col justify-center relative overflow-hidden">
                                <CardContent className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="text-sm font-semibold text-gray-700">CA Global</p>
                                        <Coins className="w-4 h-4 text-naaya-terracotta/50" />
                                    </div>
                                    {stats.loading ? <Skeleton className="h-10 w-24 bg-white/50" /> : (
                                        <div className="text-3xl font-bold font-heading text-gray-900">{stats.totalRevenue} €</div>
                                    )}
                                    <p className="text-xs text-green-700 font-bold mt-1">Données réelles (Firebase)</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-[#E4D9F2] border-none shadow-sm h-32 flex flex-col justify-center relative overflow-hidden">
                                <CardContent className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="text-sm font-semibold text-gray-700">Panier Moyen</p>
                                        <ShoppingBag className="w-4 h-4 text-purple-400" />
                                    </div>
                                    {stats.loading ? <Skeleton className="h-10 w-24 bg-white/50" /> : (
                                        <div className="text-3xl font-bold font-heading text-gray-900">{stats.averageCart.toFixed(2)} €</div>
                                    )}
                                    <p className="text-xs text-purple-700 font-bold mt-1">Valeur moyenne des commandes</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-[#D1E8E2] border-none shadow-sm h-32 flex flex-col justify-center relative overflow-hidden">
                                <CardContent className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="text-sm font-semibold text-gray-700">Conversion Audio</p>
                                        <Activity className="w-4 h-4 text-emerald-500" />
                                    </div>
                                    {stats.loading ? <Skeleton className="h-10 w-24 bg-white/50" /> : (
                                        <div className="text-3xl font-bold font-heading text-gray-900">{stats.audioConversionRate.toFixed(1)}%</div>
                                    )}
                                    <p className="text-xs text-emerald-700 font-bold mt-1">Audios achetés / extraits générés</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-[#D0E6FC] border-none shadow-sm h-32 flex flex-col justify-center relative overflow-hidden">
                                <CardContent className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="text-sm font-semibold text-gray-700">Volume Total</p>
                                        <Package className="w-4 h-4 text-blue-400" />
                                    </div>
                                    {stats.loading ? <Skeleton className="h-10 w-24 bg-white/50" /> : (
                                        <div className="text-3xl font-bold font-heading text-gray-900">{stats.volumeByProduct.box + stats.volumeByProduct.audio} <span className="text-sm font-sans font-normal text-gray-600">unités</span></div>
                                    )}
                                    <p className="text-[10px] text-blue-700/80 font-bold mt-1 truncate">
                                        📦 Boîtes: {stats.volumeByProduct.box} • 🎧 Audio: {stats.volumeByProduct.audio}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Middle section matching design */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card className="shadow-sm border-gray-100 flex flex-col h-full rounded-2xl">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-base font-semibold text-gray-800">Performances par Thème (Quantités)</CardTitle>
                                    <CardDescription>Les thèmes préférés (Boîtes physiques vs Audios purs)</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-[300px] w-full pt-4">
                                    {stats.loading ? (
                                        <Skeleton className="h-[260px] w-full bg-gray-100 rounded-xl" />
                                    ) : (
                                        <div className="h-[260px] w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={stats.salesDistribution} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                                    <XAxis dataKey="theme" tickLine={false} axisLine={false} tick={{fill: '#666', fontSize: 12}} />
                                                    <YAxis tickLine={false} axisLine={false} tick={{fill: '#666', fontSize: 12}} />
                                                    <Tooltip cursor={{fill: '#f4f4f5'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                                    <Legend iconType="circle" wrapperStyle={{fontSize: '12px', paddingTop: '10px'}} />
                                                    <Bar dataKey="box" stackId="a" name="Boîtes" fill={COLORS[0]} radius={[0, 0, 4, 4]} />
                                                    <Bar dataKey="audio" stackId="a" name="Audios purs" fill={COLORS[1]} radius={[4, 4, 0, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            
                            <Card className="shadow-sm border-gray-100 rounded-2xl h-full flex flex-col">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-base font-semibold text-gray-800">Répartition Chiffre d'Affaires</CardTitle>
                                    <CardDescription>Dichotomie Physique / Numérique</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-[300px] w-full flex items-center justify-center">
                                    {stats.loading ? (
                                        <Skeleton className="h-48 w-48 rounded-full bg-gray-100" />
                                    ) : (
                                        <div className="h-[260px] w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={[
                                                            { name: 'Boîtes Physiques', value: stats.revenueByProduct.box },
                                                            { name: 'Histoires Audios', value: stats.revenueByProduct.audio }
                                                        ]}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={60}
                                                        outerRadius={90}
                                                        paddingAngle={5}
                                                        dataKey="value"
                                                        stroke="none"
                                                    >
                                                        {[...Array(2)].map((_, index) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} itemStyle={{color: '#333'}} />
                                                    <Legend iconType="circle" wrapperStyle={{fontSize: '12px'}} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                    </div>
                ) : activeTab === 'storyFactory' ? (
                    <StoryFactory />
                ) : activeTab === 'orders' ? (
                    <OrdersTab />
                ) : activeTab === 'inventory' ? (
                    <InventoryTab />
                ) : activeTab === 'customers' ? (
                    <CustomersTab />
                ) : (
                    <PaymentAnomaliesTab />
                )}
            </main>
        </div>
    );
}
