import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/Button';
import { Download } from 'lucide-react';
import Papa from 'papaparse';
import { auth } from '@/lib/firebase';

export default function CustomersTab() {
    const [customers, setCustomers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCustomers = async () => {
            setLoading(true);
            try {
                const idToken = await auth?.currentUser?.getIdToken();
                const response = await fetch('/api/admin/customers', { 
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${idToken || ''}`
                    }
                });
                if (!response.ok) throw new Error('Erreur lors de la récupération');
                const data = await response.json();

                let fetchedCustomers = data.customers;

                // Sort by date locally
                fetchedCustomers.sort((a: any, b: any) => {
                    const dateA = (a.created_at && a.created_at._seconds) ? a.created_at._seconds * 1000 : 0;
                    const dateB = (b.created_at && b.created_at._seconds) ? b.created_at._seconds * 1000 : 0;
                    return dateB - dateA;
                });

                // Polyfill toMillis for the UI component rendering logic if it uses it directly
                fetchedCustomers = fetchedCustomers.map((c: any) => {
                    if (c.created_at && c.created_at._seconds) {
                         c.created_at.toMillis = () => c.created_at._seconds * 1000;
                    }
                    return c;
                });

                setCustomers(fetchedCustomers);
            } catch (error) {
                console.error("Erreur lors de la récupération des clients:", error);
            } finally {
                setLoading(false);
            }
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
