import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { auth } from '@/lib/firebase';

export default function OrdersTab() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);
            try {
                const idToken = await auth?.currentUser?.getIdToken();
                const response = await fetch('/api/admin/orders', { 
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${idToken || ''}`
                    }
                });
                if (!response.ok) throw new Error('Erreur lors de la récupération');
                const data = await response.json();

                // Convert timestamp objects to match what UI expects if necessary
                const fetchedOrders = data.orders.map((order: any) => {
                    if (order.created_at && order.created_at._seconds) {
                        order.created_at = {
                            toDate: () => new Date(order.created_at._seconds * 1000)
                        };
                    }
                    return order;
                });

                setOrders(fetchedOrders);
            } catch (error) {
                console.error("Error fetching orders:", error);
            }
            setLoading(false);
        };

        fetchOrders();
    }, []);

    const filteredOrders = orders.filter(order => {
        if (!startDate && !endDate) return true;

        let orderDate = new Date();
        if (order.created_at?.toDate) {
             orderDate = order.created_at.toDate();
        } else if (order.created_at) {
             orderDate = new Date(order.created_at);
        }

        const start = startDate ? new Date(startDate) : new Date('2000-01-01');
        const end = endDate ? new Date(endDate) : new Date('2100-01-01');
        end.setHours(23, 59, 59, 999);

        return orderDate >= start && orderDate <= end;
    });

    return (
        <div className="space-y-6">
            <div className="flex gap-4 items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
                    <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
                    <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                <div className="pt-6 text-sm text-gray-500">
                    {filteredOrders.length} commande(s) trouvée(s)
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
                                        <TableHead>ID</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Client</TableHead>
                                        <TableHead>Statut</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredOrders.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                                                Aucune commande trouvée.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredOrders.map(order => {
                                            let displayDate = 'N/A';
                                            if (order.created_at?.toDate) {
                                                displayDate = order.created_at.toDate().toLocaleString('fr-FR');
                                            } else if (order.created_at) {
                                                displayDate = new Date(order.created_at).toLocaleString('fr-FR');
                                            }

                                            return (
                                                <TableRow key={order.id}>
                                                    <TableCell className="font-medium text-sm text-gray-900">{order.id}</TableCell>
                                                    <TableCell className="text-sm text-gray-500">{displayDate}</TableCell>
                                                    <TableCell className="text-sm">{order.customer_email || 'N/A'}</TableCell>
                                                    <TableCell>
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            order.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {order.status || 'N/A'}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="text-right font-medium">
                                                        {order.amount_total ? `${(order.amount_total / 100).toFixed(2)} €` : 'N/A'}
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
