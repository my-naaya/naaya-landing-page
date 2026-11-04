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
    const [sendingOrderId, setSendingOrderId] = useState<string | null>(null);
    const [actionMessage, setActionMessage] = useState<string | null>(null);

    const handleSendBalanceLink = async (orderId: string) => {
        setSendingOrderId(orderId);
        setActionMessage(null);
        try {
            const idToken = await auth?.currentUser?.getIdToken();
            const response = await fetch('/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken || ''}`
                },
                body: JSON.stringify({ orderId }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de la génération du lien');
            }

            // Mise à jour de l'état local avec les nouvelles données du solde
            setOrders(prev => prev.map(ord => {
                if (ord.id === orderId) {
                    return {
                        ...ord,
                        balanceStatus: 'payment_requested',
                        balancePaymentUrl: data.paymentUrl,
                        balanceNotificationSentAt: data.sentAt,
                        balanceDueDeadline: data.deadline,
                        shippingFeeDue: data.shippingFee,
                        totalBalanceDue: data.totalBalance,
                    };
                }
                return ord;
            }));

            setActionMessage(`Lien de solde généré pour la commande ${orderId} (${data.totalBalance.toFixed(2)} € avec ${data.shippingLabel}).`);
        } catch (error: any) {
            console.error("Erreur sendBalanceLink:", error);
            alert(`Erreur : ${error.message}`);
        } finally {
            setSendingOrderId(null);
        }
    };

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
                    const rawDate = order.created_at || order.createdAt;
                    if (rawDate && rawDate._seconds) {
                        order.created_at = {
                            toDate: () => new Date(rawDate._seconds * 1000)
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
        const rawDate = order.created_at || order.createdAt;
        if (rawDate?.toDate) {
             orderDate = rawDate.toDate();
        } else if (rawDate) {
             orderDate = new Date(rawDate);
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

            {actionMessage && (
                <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl text-sm flex justify-between items-center">
                    <span>✓ {actionMessage}</span>
                    <button onClick={() => setActionMessage(null)} className="text-green-600 hover:text-green-900 font-bold ml-4">✕</button>
                </div>
            )}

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
                                        <TableHead className="text-right">Montant</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredOrders.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                                                Aucune commande trouvée.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredOrders.map(order => {
                                            let displayDate = 'N/A';
                                            const rawDate = order.created_at || order.createdAt;
                                            if (rawDate?.toDate) {
                                                displayDate = rawDate.toDate().toLocaleString('fr-FR');
                                            } else if (rawDate) {
                                                displayDate = new Date(rawDate).toLocaleString('fr-FR');
                                            }

                                            const isDepositOrder = order.status === 'deposit_paid' || order.isReservation;
                                            const customerEmail = order.customer_email || order.customerEmail || 'N/A';
                                            const amountCents = order.amount_total || order.amountTotal;
                                            const amountPaidEuros = amountCents ? amountCents / 100 : (order.total_amount ? Number(order.total_amount) : 0);
                                            const balanceDue = order.totalBalanceDue ?? order.total_balance_due ?? 44.89;
                                            const productBalance = order.balanceDue ?? order.balance_due ?? 39.99;
                                            const shippingFee = order.shippingFeeDue ?? order.shipping_fee_due ?? 4.90;

                                            return (
                                                <TableRow key={order.id} className={isDepositOrder ? "bg-amber-50/30" : ""}>
                                                    <TableCell className="font-medium text-sm text-gray-900">
                                                        <div className="font-mono text-xs text-gray-800">{order.id}</div>
                                                        {isDepositOrder && (
                                                            <span className="inline-block mt-1 text-[11px] font-semibold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded">
                                                                Réservation
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-sm text-gray-500">{displayDate}</TableCell>
                                                    <TableCell className="text-sm">{customerEmail}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-col gap-1 items-start">
                                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                                                order.status === 'deposit_paid'
                                                                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                                                    : order.status === 'paid'
                                                                    ? 'bg-green-100 text-green-800 border border-green-200'
                                                                    : 'bg-gray-100 text-gray-800'
                                                            }`}>
                                                                {order.status === 'deposit_paid'
                                                                    ? 'Acompte payé (30,00 €)'
                                                                    : order.status === 'paid'
                                                                    ? 'Payée (Intégrale)'
                                                                    : order.status || 'N/A'}
                                                            </span>
                                                            {isDepositOrder && order.status === 'deposit_paid' && (
                                                                <span className="text-[11px] font-medium text-amber-800">
                                                                    Solde en attente : {balanceDue.toFixed(2)} €
                                                                </span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="font-semibold text-gray-900">
                                                            {amountPaidEuros > 0 ? `${amountPaidEuros.toFixed(2)} €` : 'N/A'}
                                                        </div>
                                                        {isDepositOrder && order.status === 'deposit_paid' && (
                                                            <div className="text-[11px] text-gray-500 mt-0.5">
                                                                Acompte versé · Solde restant : {productBalance.toFixed(2)} € + {shippingFee.toFixed(2)} € port
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        {isDepositOrder && order.status === 'deposit_paid' ? (
                                                            <div className="flex flex-col items-end gap-1.5">
                                                                <button
                                                                    onClick={() => handleSendBalanceLink(order.id)}
                                                                    disabled={sendingOrderId === order.id}
                                                                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50 transition-colors shadow-sm"
                                                                >
                                                                    {sendingOrderId === order.id
                                                                        ? "Envoi en cours..."
                                                                        : order.balanceStatus === 'payment_requested'
                                                                        ? "Renvoyer le lien de solde"
                                                                        : "Envoyer le lien de solde"}
                                                                </button>
                                                                {order.balanceNotificationSentAt && (
                                                                    <div className="text-[11px] text-gray-500 text-right leading-tight">
                                                                        <div>Envoyé le {new Date(order.balanceNotificationSentAt).toLocaleDateString('fr-FR')}</div>
                                                                        {order.balanceDueDeadline && (
                                                                            <div className="text-amber-800 font-medium">
                                                                                Échéance (30j) : {new Date(order.balanceDueDeadline).toLocaleDateString('fr-FR')}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                {order.balancePaymentUrl && (
                                                                    <button
                                                                        onClick={() => {
                                                                            navigator.clipboard?.writeText(order.balancePaymentUrl);
                                                                            alert("Lien de paiement de solde copié !");
                                                                        }}
                                                                        className="text-[11px] text-blue-600 hover:underline font-mono"
                                                                        title={order.balancePaymentUrl}
                                                                    >
                                                                        Copier le lien
                                                                    </button>
                                                                )}
                                                            </div>
                                                        ) : order.isReservation && order.status === 'paid' ? (
                                                            <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded">
                                                                ✓ Solde réglé
                                                            </span>
                                                        ) : (
                                                            <span className="text-xs text-gray-400">—</span>
                                                        )}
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
