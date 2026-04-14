import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function InventoryTab() {
    const [inventory, setInventory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInventory = async () => {
            setLoading(true);
            try {
                // If there's an 'order' or similar field for sorting we'd use it. For now simple fetch.
                const q = query(collection(db, 'inventory'));
                const querySnapshot = await getDocs(q);
                const fetchedInventory = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setInventory(fetchedInventory);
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
                    <h2 className="text-lg font-semibold text-gray-800">Gestion des Stocks</h2>
                    <p className="text-sm text-gray-500">Vue en lecture seule de l'inventaire actuel.</p>
                </div>
                <div className="text-sm font-medium text-gray-600 bg-gray-50 px-3 py-1 rounded-full">
                    Mode Consultation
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
                                        <TableHead>ID Produit</TableHead>
                                        <TableHead>Nom du Produit</TableHead>
                                        <TableHead>Stock Actuel</TableHead>
                                        <TableHead>Statut</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {inventory.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                                                Aucun produit trouvé dans l'inventaire.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        inventory.map(item => (
                                            <TableRow key={item.id}>
                                                <TableCell className="font-medium text-sm text-gray-900">{item.id}</TableCell>
                                                <TableCell className="text-sm">{item.name || item.title || 'N/A'}</TableCell>
                                                <TableCell className="text-sm font-medium">{item.stock ?? 'N/A'}</TableCell>
                                                <TableCell>
                                                    {item.stock !== undefined ? (
                                                        item.stock > 10 ? (
                                                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">En stock</span>
                                                        ) : item.stock > 0 ? (
                                                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Stock faible</span>
                                                        ) : (
                                                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">Rupture</span>
                                                        )
                                                    ) : (
                                                        <span className="text-gray-400">N/A</span>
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
