import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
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

    // État pour la modale de réconciliation / déblocage
    const [reconciliationModal, setReconciliationModal] = useState<{
        order: any;
        action: 'confirm_sent' | 'unlock_cancelled';
    } | null>(null);
    const [reconciliationMessageId, setReconciliationMessageId] = useState('');
    const [reconciliationAcceptedAt, setReconciliationAcceptedAt] = useState('');
    const [confirmedFromBrevoLogs, setConfirmedFromBrevoLogs] = useState(false);
    const [confirmedNotAcceptedByBrevo, setConfirmedNotAcceptedByBrevo] = useState(false);
    const [reconciliationNote, setReconciliationNote] = useState('');
    const [reconciling, setReconciling] = useState(false);
    const [showRecoveryProcedureModal, setShowRecoveryProcedureModal] = useState<any | null>(null);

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
                // Si une anomalie ou un état suspendu est détecté, on actualise l'ordre localement
                if (response.status === 409 || data.ambiguousState) {
                    setOrders(prev => prev.map(ord => {
                        if (ord.id === orderId) {
                            return {
                                ...ord,
                                balanceStatus: 'sending',
                                ambiguousState: true,
                                balanceNotificationMessageId: data.brevoMessageId || ord.balanceNotificationMessageId,
                                balanceOperation: {
                                    ...(ord.balanceOperation || {}),
                                    startedAt: data.sentAt || data.startedAt || new Date().toISOString(),
                                    brevoMessageId: data.brevoMessageId || ord.balanceOperation?.brevoMessageId,
                                    paymentUrl: data.paymentUrl || ord.balanceOperation?.paymentUrl,
                                }
                            };
                        }
                        return ord;
                    }));
                }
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
                        balanceNotificationMessageId: data.brevoMessageId,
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

    const handleOpenReconcile = (order: any, action: 'confirm_sent' | 'unlock_cancelled') => {
        const defaultMsgId = order.balanceNotificationMessageId || order.balanceOperation?.brevoMessageId || '';
        setReconciliationMessageId(defaultMsgId);
        const defaultAcceptedAt = order.balanceOperation?.brevoAcceptedAt || '';
        setReconciliationAcceptedAt(defaultAcceptedAt);
        setConfirmedFromBrevoLogs(false);
        setConfirmedNotAcceptedByBrevo(false);
        setReconciliationNote(action === 'confirm_sent' ? 'Vérifié dans les journaux Brevo : e-mail bien accepté' : 'Vérifié dans Brevo : e-mail non reçu');
        setReconciliationModal({ order, action });
    };

    const handleMarkTimeUnknown = async () => {
        if (!reconciliationModal) return;
        const { order } = reconciliationModal;
        if (!reconciliationMessageId.trim()) {
            alert("Un identifiant de message Brevo est requis pour attester de l'acceptation.");
            return;
        }
        setReconciling(true);
        try {
            const idToken = await auth?.currentUser?.getIdToken();
            const response = await fetch('/api/admin/orders/reconcile-balance-link', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken || ''}`
                },
                body: JSON.stringify({
                    orderId: order.id,
                    action: 'mark_ambiguous_time_unknown',
                    brevoMessageId: reconciliationMessageId.trim(),
                    note: reconciliationNote.trim() || undefined,
                }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Erreur lors du verrouillage ambigu');

            setOrders(prev => prev.map(ord => {
                if (ord.id === order.id) {
                    return {
                        ...ord,
                        balanceStatus: 'ambiguous',
                        balanceNotificationMessageId: data.brevoMessageId,
                        ambiguousState: true,
                    };
                }
                return ord;
            }));

            setActionMessage(`Commande ${order.id} bloquée en état ambigu (heure inconnue). Tout renvoi est strictement bloqué.`);
            setReconciliationModal(null);
        } catch (err: any) {
            console.error("Erreur mark_ambiguous_time_unknown:", err);
            alert(`Erreur : ${err.message}`);
        } finally {
            setReconciling(false);
        }
    };

    const handleExecuteReconciliation = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reconciliationModal) return;

        const { order, action } = reconciliationModal;
        setReconciling(true);
        try {
            const idToken = await auth?.currentUser?.getIdToken();
            const response = await fetch('/api/admin/orders/reconcile-balance-link', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken || ''}`
                },
                body: JSON.stringify({
                    orderId: order.id,
                    action,
                    brevoMessageId: reconciliationMessageId.trim() || undefined,
                    brevoAcceptedAt: reconciliationAcceptedAt.trim() || undefined,
                    confirmedFromBrevoLogs: action === 'confirm_sent' ? confirmedFromBrevoLogs : undefined,
                    confirmedNotAcceptedByBrevo: action === 'unlock_cancelled' ? confirmedNotAcceptedByBrevo : undefined,
                    note: reconciliationNote.trim() || undefined,
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de la réconciliation');
            }

            if (action === 'confirm_sent') {
                setOrders(prev => prev.map(ord => {
                    if (ord.id === order.id) {
                        return {
                            ...ord,
                            balanceStatus: 'payment_requested',
                            balanceDueDeadline: data.deadline,
                            balanceNotificationSentAt: data.sentAt,
                            balanceNotificationMessageId: data.brevoMessageId,
                            ambiguousState: false,
                        };
                    }
                    return ord;
                }));
                setActionMessage(`Commande ${order.id} réconciliée avec succès (échéance au ${new Date(data.deadline).toLocaleDateString('fr-FR')}) sans renvoi d'e-mail.`);
            } else {
                setOrders(prev => prev.map(ord => {
                    if (ord.id === order.id) {
                        return {
                            ...ord,
                            balanceStatus: 'pending',
                            ambiguousState: false,
                        };
                    }
                    return ord;
                }));
                setActionMessage(`Verrou libéré pour la commande ${order.id}. Vous pouvez à nouveau envoyer le lien de solde.`);
            }

            setReconciliationModal(null);
        } catch (error: any) {
            console.error("Erreur réconciliation:", error);
            alert(`Erreur : ${error.message}`);
        } finally {
            setReconciling(false);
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

                                            // Détection des états distribués (en cours vs suspendu/ambigu)
                                            const isSending = order.balanceStatus === 'sending';
                                            const isExplicitAmbiguous = order.balanceStatus === 'ambiguous';
                                            const startedAt = order.balanceOperation?.startedAt;
                                            const diffMs = startedAt ? (Date.now() - new Date(startedAt).getTime()) : 0;
                                            const isStaleOrAmbiguous = isExplicitAmbiguous || (isSending && (diffMs >= 5 * 60 * 1000 || order.ambiguousState));
                                            const isInFlight = isSending && !isStaleOrAmbiguous;

                                            return (
                                                <TableRow key={order.id} className={isDepositOrder ? (isExplicitAmbiguous ? "bg-purple-50/40" : (isStaleOrAmbiguous ? "bg-amber-100/40" : "bg-amber-50/30")) : ""}>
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
                                                            {isExplicitAmbiguous ? (
                                                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-900 bg-purple-100 border border-purple-200 px-2 py-0.5 rounded">
                                                                    ⚠️ Accepté Brevo · Heure inconnue (Bloqué)
                                                                </span>
                                                            ) : isStaleOrAmbiguous ? (
                                                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-800 bg-red-100 border border-red-200 px-2 py-0.5 rounded">
                                                                    ⚠️ Envoi ambigu / À vérifier
                                                                </span>
                                                            ) : null}
                                                            {isInFlight && (
                                                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-800 bg-blue-100 border border-blue-200 px-2 py-0.5 rounded">
                                                                    ⏳ Envoi en cours...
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
                                                                {isExplicitAmbiguous ? (
                                                                    <div className="flex items-center gap-2">
                                                                        <button
                                                                            onClick={() => handleOpenReconcile(order, 'confirm_sent')}
                                                                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
                                                                            title="Saisir l'horodatage retrouvé dans les logs Brevo"
                                                                        >
                                                                            ✓ Réconcilier (heure retrouvée)
                                                                        </button>
                                                                        <button
                                                                            onClick={() => setShowRecoveryProcedureModal(order)}
                                                                            className="px-2 py-1 text-xs font-medium rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 transition-colors"
                                                                            title="Consulter la procédure de récupération sûre"
                                                                        >
                                                                            ℹ️ Procédure
                                                                        </button>
                                                                    </div>
                                                                ) : isStaleOrAmbiguous ? (
                                                                    <div className="flex items-center gap-2">
                                                                        <button
                                                                            onClick={() => handleOpenReconcile(order, 'confirm_sent')}
                                                                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
                                                                            title="Réconcilier comme envoyé si Brevo a bien accepté l'e-mail"
                                                                        >
                                                                            ✓ Réconcilier sans renvoi
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleOpenReconcile(order, 'unlock_cancelled')}
                                                                            className="px-2 py-1 text-xs font-medium rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300 transition-colors"
                                                                            title="Libérer le verrou UNIQUEMENT si l'e-mail n'a pas été accepté dans Brevo"
                                                                        >
                                                                            ✕ Débloquer
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => handleSendBalanceLink(order.id)}
                                                                        disabled={sendingOrderId === order.id || isInFlight}
                                                                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50 transition-colors shadow-sm"
                                                                    >
                                                                        {sendingOrderId === order.id || isInFlight
                                                                            ? "Envoi en cours..."
                                                                            : order.balanceStatus === 'payment_requested'
                                                                            ? "Renvoyer le lien de solde"
                                                                            : "Envoyer le lien de solde"}
                                                                    </button>
                                                                )}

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

            {/* Modale de réconciliation / déblocage admin */}
            {reconciliationModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <Card className="max-w-md w-full bg-white shadow-xl rounded-2xl border-none overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <CardContent className="p-6 space-y-4">
                            <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                                <div>
                                    <h3 className="font-bold text-gray-900 text-base">
                                        {reconciliationModal.action === 'confirm_sent'
                                            ? 'Réconcilier l’envoi (sans renvoi d’e-mail)'
                                            : 'Débloquer le verrou suspendu'}
                                    </h3>
                                    <p className="text-xs text-gray-500 font-mono mt-0.5">
                                        Commande : {reconciliationModal.order.id}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setReconciliationModal(null)}
                                    className="text-gray-400 hover:text-gray-600 font-bold"
                                >
                                    ✕
                                </button>
                            </div>

                            {reconciliationModal.action === 'confirm_sent' ? (
                                <div className="text-xs text-gray-600 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                                    <p className="font-semibold text-emerald-900 mb-1">
                                        ✓ Aucun e-mail ne sera renvoyé au client.
                                    </p>
                                    Cette action certifie que Brevo a accepté l’e-mail. Elle fixera l’échéance légale de 30 jours à partir de l’heure d’acceptation et passera le solde en statut « demandé ».
                                </div>
                            ) : (
                                <div className="text-xs text-gray-600 bg-amber-50 border border-amber-200 rounded-xl p-3">
                                    <p className="font-semibold text-amber-900 mb-1">
                                        ⚠️ Libération du verrou « Envoi en cours »
                                    </p>
                                    À utiliser uniquement si vous avez vérifié dans les journaux Brevo que l’e-mail n’a <strong>jamais</strong> été reçu. La commande repassera en attente d’envoi.
                                </div>
                            )}

                            <form onSubmit={handleExecuteReconciliation} className="space-y-4">
                                {reconciliationModal.action === 'confirm_sent' && (
                                    <>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                Message ID Brevo (Preuve d&apos;acceptation) : *
                                            </label>
                                            <Input
                                                value={reconciliationMessageId}
                                                onChange={(e) => setReconciliationMessageId(e.target.value)}
                                                placeholder="Ex: <202611041200.12345678@smtp-relay.brevo.com>"
                                                className="font-mono text-xs w-full"
                                                required
                                                autoFocus
                                            />
                                            <p className="text-[11px] text-gray-400 mt-1">
                                                Identifiant unique certifiant l&apos;acceptation dans le Dashboard Brevo (Transactionnel &gt; Logs).
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                                                Horodatage précis d&apos;acceptation Brevo (relevé dans les logs) : *
                                            </label>
                                            <Input
                                                value={reconciliationAcceptedAt}
                                                onChange={(e) => setReconciliationAcceptedAt(e.target.value)}
                                                placeholder="Ex: 2026-11-04T12:00:00.000Z"
                                                className="font-mono text-xs w-full"
                                                required
                                            />
                                            <p className="text-[11px] text-gray-400 mt-1">
                                                L&apos;échéance de 30 jours est calculée strictement à partir de cet instant certifié.
                                            </p>
                                        </div>

                                        {/* Confirmation explicite obligatoire */}
                                        <div className="flex items-start gap-2 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-200">
                                            <input
                                                type="checkbox"
                                                id="confirmBrevoLogs"
                                                checked={confirmedFromBrevoLogs}
                                                onChange={(e) => setConfirmedFromBrevoLogs(e.target.checked)}
                                                className="mt-0.5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                                                required
                                            />
                                            <label htmlFor="confirmBrevoLogs" className="text-xs text-emerald-950 font-medium cursor-pointer">
                                                Je certifie que cet horodatage et ce Message ID ont été formellement vérifiés dans les journaux Brevo (Transactionnel &gt; Logs).
                                            </label>
                                        </div>

                                        {/* Option sûre si l'heure est introuvable */}
                                        <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-3 space-y-2">
                                            <p className="text-xs font-semibold text-amber-900">
                                                ⚠️ E-mail accepté mais heure exacte introuvable dans Brevo ?
                                            </p>
                                            <p className="text-[11px] text-amber-800 leading-relaxed">
                                                Ne calculez aucune échéance inventée et ne renvoyez pas l&apos;e-mail. Maintenez la commande bloquée en état ambigu afin d&apos;empêcher tout doublon.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={handleMarkTimeUnknown}
                                                disabled={reconciling || !reconciliationMessageId.trim()}
                                                className="px-3 py-1.5 text-xs font-semibold bg-amber-200 hover:bg-amber-300 text-amber-900 rounded-lg transition-colors border border-amber-300"
                                            >
                                                Garder bloquée en état ambigu (heure inconnue)
                                            </button>
                                        </div>
                                    </>
                                )}

                                {reconciliationModal.action === 'unlock_cancelled' && (
                                    <div className="flex items-start gap-2 bg-amber-50/70 p-2.5 rounded-lg border border-amber-200">
                                        <input
                                            type="checkbox"
                                            id="confirmNotAccepted"
                                            checked={confirmedNotAcceptedByBrevo}
                                            onChange={(e) => setConfirmedNotAcceptedByBrevo(e.target.checked)}
                                            className="mt-0.5 rounded border-gray-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                                            required
                                        />
                                        <label htmlFor="confirmNotAccepted" className="text-xs text-amber-950 font-medium cursor-pointer">
                                            Je certifie avoir vérifié dans les journaux Brevo que l&apos;e-mail n&apos;a <strong>pas</strong> été reçu ni accepté pour ce client.
                                        </label>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                                        Note d&apos;audit administrateur :
                                    </label>
                                    <Input
                                        value={reconciliationNote}
                                        onChange={(e) => setReconciliationNote(e.target.value)}
                                        placeholder="Ex: Vérifié dans Brevo à 18h45"
                                        className="text-xs w-full"
                                    />
                                </div>

                                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setReconciliationModal(null)}
                                        disabled={reconciling}
                                    >
                                        Annuler
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={
                                            reconciling ||
                                            (reconciliationModal.action === 'confirm_sent' &&
                                                (!confirmedFromBrevoLogs ||
                                                    !reconciliationMessageId.trim() ||
                                                    !reconciliationAcceptedAt.trim())) ||
                                            (reconciliationModal.action === 'unlock_cancelled' &&
                                                !confirmedNotAcceptedByBrevo)
                                        }
                                        className={reconciliationModal.action === 'confirm_sent'
                                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                            : 'bg-orange-600 hover:bg-orange-700 text-white'}
                                    >
                                        {reconciling ? 'Traitement...' : (reconciliationModal.action === 'confirm_sent' ? 'Confirmer la réconciliation' : 'Débloquer la commande')}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Modale de procédure de récupération sûre (état ambigu heure inconnue) */}
            {showRecoveryProcedureModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <Card className="max-w-md w-full bg-white shadow-xl rounded-2xl border-none overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <CardContent className="p-6 space-y-4">
                            <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                                <div>
                                    <h3 className="font-bold text-gray-900 text-base">
                                        Procédure de récupération sûre
                                    </h3>
                                    <p className="text-xs text-gray-500 font-mono mt-0.5">
                                        Commande : {showRecoveryProcedureModal.id}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowRecoveryProcedureModal(null)}
                                    className="text-gray-400 hover:text-gray-600 font-bold"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="text-xs text-gray-700 space-y-3 bg-purple-50/60 p-4 rounded-xl border border-purple-200">
                                <p className="font-semibold text-purple-950">
                                    Cette commande est protégée contre tout envoi doublon :
                                </p>
                                <ol className="list-decimal pl-4 space-y-2 text-purple-900">
                                    <li>
                                        <strong>Contacter le support Brevo</strong> avec l&apos;adresse du destinataire (<code className="font-mono text-[11px] bg-purple-100 px-1 py-0.5 rounded">{showRecoveryProcedureModal.customerEmail || showRecoveryProcedureModal.customer_email}</code>) et le Message ID (<code className="font-mono text-[11px] bg-purple-100 px-1 py-0.5 rounded">{showRecoveryProcedureModal.balanceNotificationMessageId || 'N/A'}</code>) pour obtenir l&apos;horodatage exact de prise en charge.
                                    </li>
                                    <li>
                                        <strong>Réconcilier avec l&apos;heure certifiée</strong> : dès que vous avez la date et l&apos;heure exactes, cliquez sur <em>« ✓ Réconcilier (heure retrouvée) »</em> pour initialiser l&apos;échéance des 30 jours.
                                    </li>
                                    <li>
                                        <strong>Contact direct si irrécupérable</strong> : si l&apos;horodatage reste définitivement introuvable, contactez directement le client par canal administratif sécurisé sans utiliser le bouton d&apos;envoi automatique.
                                    </li>
                                </ol>
                            </div>

                            <div className="flex justify-end pt-2 border-t border-gray-100">
                                <Button
                                    type="button"
                                    onClick={() => setShowRecoveryProcedureModal(null)}
                                    className="bg-purple-900 hover:bg-purple-950 text-white text-xs"
                                >
                                    Fermer
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
