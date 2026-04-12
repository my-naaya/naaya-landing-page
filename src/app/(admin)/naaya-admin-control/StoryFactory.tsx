"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Copy, Navigation } from 'lucide-react';
import { toast } from 'sonner';

interface StoryRequest {
    id: string;
    firstName: string;
    email: string;
    theme: string;
    createdAt: any;
    source: string;
}

export default function StoryFactory() {
    const [requests, setRequests] = useState<StoryRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(
            collection(db, 'Home_stories'),
            orderBy('createdAt', 'desc'),
            limit(50)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data: StoryRequest[] = [];
            snapshot.forEach((doc) => {
                data.push({ id: doc.id, ...doc.data() } as StoryRequest);
            });
            setRequests(data);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const copyScript = (req: StoryRequest) => {
        const text = `Raconte un extrait d'histoire magique (140 mots) pour l'enfant ${req.firstName} sur le thème ${req.theme}. Ton chaleureux, idéal pour une narration audio douce.`;
        navigator.clipboard.writeText(text);
        toast.success("Script copié dans le presse-papier !");
    };

    const openElevenLabs = () => {
        window.open('https://elevenlabs.io/speech-synthesis', '_blank');
    };

    return (
        <Card className="border-gray-100 shadow-sm rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle className="text-xl font-heading text-gray-800">Extraits Audio</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">Dernières demandes du site web.</p>
                </div>
                <Button onClick={openElevenLabs} variant="outline" className="gap-2 rounded-xl border-gray-200 shadow-sm">
                    <Navigation className="w-4 h-4 text-naaya-terracotta" />
                    Lancer ElevenLabs
                </Button>
            </CardHeader>
            <CardContent>
                <div className="rounded-xl border border-gray-100 overflow-hidden bg-white">
                    <Table>
                        <TableHeader className="bg-gray-50 border-b border-gray-100">
                            <TableRow className="hover:bg-gray-50">
                                <TableHead className="text-gray-500 font-semibold h-12">Date</TableHead>
                                <TableHead className="text-gray-500 font-semibold">Enfant</TableHead>
                                <TableHead className="text-gray-500 font-semibold">Email (Parent)</TableHead>
                                <TableHead className="text-gray-500 font-semibold">Thème</TableHead>
                                <TableHead className="text-right text-gray-500 font-semibold">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-12 text-gray-500">
                                        <div className="h-4 w-4 rounded-full border-2 border-naaya-terracotta border-t-transparent animate-spin inline-block mr-2"></div>
                                        Chargement en cours...
                                    </TableCell>
                                </TableRow>
                            ) : requests.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-12 text-gray-500">
                                        Aucune demande d'histoire pour le moment.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                requests.map((req) => (
                                    <TableRow key={req.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                                        <TableCell className="font-medium text-xs text-gray-500">
                                            {req.createdAt ? new Date(req.createdAt.toMillis()).toLocaleString('fr-FR', {
                                                day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                                            }) : 'N/A'}
                                        </TableCell>
                                        <TableCell className="font-semibold text-naaya-dark">{req.firstName}</TableCell>
                                        <TableCell className="text-gray-600 font-medium text-sm">{req.email}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="bg-naaya-terracotta/10 text-naaya-terracotta border-none hover:bg-naaya-terracotta/20">
                                                {req.theme}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button 
                                                variant="default" 
                                                size="sm" 
                                                className="gap-2 bg-naaya-green hover:bg-naaya-dark text-white rounded-lg shadow-sm"
                                                onClick={() => copyScript(req)}
                                            >
                                                <Copy className="w-3 h-3" />
                                                Copier Script 60s
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
