import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { auth } from '@/lib/firebase';

export default function InventoryTab() {
    const [inventory, setInventory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInventory = async () => {
            setLoading(true);
            try {
                const idToken = await auth?.currentUser?.getIdToken();
                const response = await fetch('/api/admin/inventory', { 
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${idToken || ''}`
                    }
                });
                if (!response.ok) throw new Error('Erreur lors de la récupération');
                const data = await response.json();

                // Produits physiques (Box)
                const inventoryItems = data.inventory.map((item: any) => ({
                    ...item,
                    isAudio: false
                }));

                // Produits numériques (Histoires Audio)
                const audioItems = data.audios.map((audio: any) => {
                    return {
                        id: audio.id,
                        name: audio.title || audio.titre || 'Audio sans titre',
                        stock: Infinity, // Valeur spéciale pour "Illimité"
                        isAudio: true,
                        sku: audio.slug || audio.id,
                        ...audio
                    };
                });

                // Fusion et tri (on met les Box en premier puis les Audios)
                setInventory([...inventoryItems, ...audioItems]);
            } catch (error) {
                console.error("Error fetching inventory:", error);
            }
            setLoading(false);
        };

        fetchInventory();
    }, []);

    return (
        <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800">Gestion des Stocks & Catalogue</h2>
                    <p className="text-sm text-gray-500">Vue consolidée des produits physiques et numériques.</p>
                </div>
                <div className="text-sm font-medium text-gray-600 bg-gray-50 px-3 py-1 rounded-full">
                    {inventory.length} produits référencés
                </div>
            </div>

            <Card className="border-none shadow-sm overflow-hidden">
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-8 space-y-4">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Nom du Produit</TableHead>
                                        <TableHead>SKU / Slug</TableHead>
                                        <TableHead>Stock Actuel</TableHead>
                                        <TableHead>Statut</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {inventory.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                                                Aucun produit trouvé dans l'inventaire.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        inventory.map(item => (
                                            <TableRow key={item.id}>
                                                <TableCell>
                                                    {item.isAudio ? (
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-100 text-purple-700">Audio</span>
                                                    ) : (
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-orange-100 text-orange-700">Box</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-sm font-medium text-gray-900">{item.name}</TableCell>
                                                <TableCell className="text-sm text-gray-500 font-mono">{item.sku || '-'}</TableCell>
                                                <TableCell className="text-sm">
                                                    {item.stock === Infinity ? (
                                                        <span className="text-gray-400 italic">Illimité</span>
                                                    ) : (
                                                        <span className="font-semibold">{item.stock ?? 0}</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {item.stock === Infinity ? (
                                                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Numérique</span>
                                                    ) : item.stock > 10 ? (
                                                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">En stock</span>
                                                    ) : item.stock > 0 ? (
                                                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Stock faible</span>
                                                    ) : (
                                                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">Rupture</span>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

