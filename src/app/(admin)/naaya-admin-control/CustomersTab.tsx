import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/Button';
import { Download } from 'lucide-react';
import Papa from 'papaparse';

export default function CustomersTab() {
    const [customers, setCustomers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCustomers = async () => {
            setLoading(true);
            try {
                // If possible, ordering by created_at. Without an index this might fail if not present on all docs,
                // but we will do a standard fetch.
                const q = query(collection(db, 'customers'));
                const querySnapshot = await getDocs(q);
                const fetchedCustomers = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                // Sort by date locally if ordering by query fails
                fetchedCustomers.sort((a, b) => {
                    const dateA = a.created_at?.toDate ? a.created_at.toDate().getTime() : new Date(a.created_at || 0).getTime();
                    const dateB = b.created_at?.toDate ? b.created_at.toDate().getTime() : new Date(b.created_at || 0).getTime();
                    return dateB - dateA;
                });

                setCustomers(fetchedCustomers);
            } catch (error) {
                console.error("Error fetching customers:", error);
            }
            setLoading(false);
        };

        fetchCustomers();
    }, []);

    const handleExportCSV = () => {
        const csvData = customers.map(c => {
            let displayDate = 'N/A';
            if (c.created_at?.toDate) {
                displayDate = c.created_at.toDate().toLocaleString('fr-FR');
            } else if (c.created_at) {
                displayDate = new Date(c.created_at).toLocaleString('fr-FR');
            }
            return {
                ID: c.id,
                Nom: c.name || c.displayName || 'N/A',
                Email: c.email || 'N/A',
                "Date d'inscription": displayDate,
                "Nombre de commandes": c.order_count || 0,
                "Total dépensé (€)": c.total_spent ? (c.total_spent / 100).toFixed(2) : '0.00'
            };
        });

        const csv = Papa.unparse(csvData);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `customers_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div>
                    <h2 className="text-lg font-semibold text-gray-800">Base Clients</h2>
                    <p className="text-sm text-gray-500">{customers.length} clients enregistrés</p>
                </div>
                <Button onClick={handleExportCSV} disabled={loading || customers.length === 0} className="bg-naaya-dark hover:bg-naaya-dark/90 text-white flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Exporter CSV
                </Button>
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
                                        <TableHead>ID</TableHead>
                                        <TableHead>Nom</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Date d'inscription</TableHead>
                                        <TableHead className="text-center">Commandes</TableHead>
                                        <TableHead className="text-right">Total dépensé</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {customers.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                                                Aucun client trouvé.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        customers.map(c => {
                                            let displayDate = 'N/A';
                                            if (c.created_at?.toDate) {
                                                displayDate = c.created_at.toDate().toLocaleString('fr-FR');
                                            } else if (c.created_at) {
                                                displayDate = new Date(c.created_at).toLocaleString('fr-FR');
                                            }

                                            return (
                                                <TableRow key={c.id}>
                                                    <TableCell className="font-medium text-xs text-gray-500" title={c.id}>
                                                        {c.id.substring(0, 8)}...
                                                    </TableCell>
                                                    <TableCell className="text-sm font-medium">{c.name || c.displayName || 'N/A'}</TableCell>
                                                    <TableCell className="text-sm text-gray-600">{c.email || 'N/A'}</TableCell>
                                                    <TableCell className="text-sm text-gray-500">{displayDate}</TableCell>
                                                    <TableCell className="text-center text-sm font-medium">
                                                        {c.order_count || 0}
                                                    </TableCell>
                                                    <TableCell className="text-right font-medium">
                                                        {c.total_spent ? `${(c.total_spent / 100).toFixed(2)} €` : '0.00 €'}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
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
