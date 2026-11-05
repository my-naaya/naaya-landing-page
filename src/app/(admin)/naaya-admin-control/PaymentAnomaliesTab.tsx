"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { auth } from '@/lib/firebase';
import { ShieldAlert, AlertTriangle, CheckCircle2, Clock, Copy, Check, MessageSquare, RefreshCw } from 'lucide-react';

interface AuditEntry {
    status: string;
    auditNote: string | null;
    updatedBy: string;
    updatedAt: string;
}

interface PaymentAnomaly {
    id: string;
    type: 'duplicate_balance_payment' | 'orphaned_balance_session' | 'invalid_currency' | 'amount_mismatch' | string;
    orderId?: string;
    sessionId?: string;
    paymentIntentId?: string;
    amountTotal?: number;
    currency?: string;
    customerEmail?: string | null;
    status: 'requires_manual_action' | 'requires_investigation' | 'in_progress' | 'resolved' | string;
    actionRequired?: string;
    lastAuditNote?: string | null;
    lastHandledBy?: string | null;
    auditTrail?: AuditEntry[];
    detectedAt?: string | null;
    updatedAt?: string | null;
    expectedCurrency?: string;
    receivedCurrency?: string;
    expectedAmountCents?: number;
    receivedAmountCents?: number;
}

export default function PaymentAnomaliesTab() {
    const [anomalies, setAnomalies] = useState<PaymentAnomaly[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedAnomaly, setSelectedAnomaly] = useState<PaymentAnomaly | null>(null);
    const [newStatus, setNewStatus] = useState<string>('in_progress');
    const [auditNote, setAuditNote] = useState<string>('');
    const [updating, setUpdating] = useState(false);
    const [actionMessage, setActionMessage] = useState<string | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    // État pour la modale de rapprochement de session orpheline
    const [reconcileAnomaly, setReconcileAnomaly] = useState<PaymentAnomaly | null>(null);
    const [targetOrderId, setTargetOrderId] = useState<string>('');
    const [reconcileAuditNote, setReconcileAuditNote] = useState<string>('');
    const [reconciling, setReconciling] = useState(false);
    const [reconcileError, setReconcileError] = useState<string | null>(null);

    const fetchAnomalies = async () => {
        setLoading(true);
        setError(null);
        try {
            const idToken = await auth?.currentUser?.getIdToken();
            const response = await fetch('/api/admin/payment-anomalies', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken || ''}`,
                },
                body: JSON.stringify({ action: 'list' }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.error || 'Erreur lors de la récupération des incidents');
            }

            const data = await response.json();
            setAnomalies(data.anomalies || []);
        } catch (err: any) {
            console.error('[PaymentAnomaliesTab] Erreur:', err);
            setError(err.message || 'Impossible de charger les anomalies');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnomalies();
    }, []);

    const handleCopy = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const handleOpenModal = (anomaly: PaymentAnomaly) => {
        setSelectedAnomaly(anomaly);
        setNewStatus(anomaly.status === 'resolved' ? 'resolved' : 'in_progress');
        setAuditNote('');
        setActionMessage(null);
    };

    const handleOpenReconcileModal = (anomaly: PaymentAnomaly) => {
        setReconcileAnomaly(anomaly);
        setTargetOrderId(anomaly.orderId && anomaly.orderId !== 'order_non_existent' ? anomaly.orderId : '');
        setReconcileAuditNote('');
        setReconcileError(null);
        setActionMessage(null);
    };

    const handleReconcileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reconcileAnomaly) return;
        if (!targetOrderId.trim()) {
            setReconcileError("L'identifiant de la commande cible est requis.");
            return;
        }

        setReconciling(true);
        setReconcileError(null);
        try {
            const idToken = await auth?.currentUser?.getIdToken();
            const response = await fetch('/api/admin/payment-anomalies', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken || ''}`,
                },
                body: JSON.stringify({
                    action: 'reconcile_orphan',
                    anomalyId: reconcileAnomaly.id,
                    targetOrderId: targetOrderId.trim(),
                    auditNote: reconcileAuditNote.trim(),
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors du rapprochement');
            }

            // Met à jour localement l'anomalie
            setAnomalies(prev => prev.map(item => {
                if (item.id === reconcileAnomaly.id) {
                    const existingTrail = item.auditTrail || [];
                    return {
                        ...item,
                        status: 'resolved',
                        lastAuditNote: reconcileAuditNote.trim() || `Rapproché avec la commande ${targetOrderId.trim()}`,
                        updatedAt: data.updatedAt,
                        auditTrail: [
                            ...existingTrail,
                            {
                                status: 'resolved',
                                auditNote: reconcileAuditNote.trim() || `Rapprochement avec commande ${targetOrderId.trim()}`,
                                updatedBy: 'Moi (Admin)',
                                updatedAt: data.updatedAt,
                            },
                        ],
                    };
                }
                return item;
            }));

            setActionMessage(`Session orpheline rapprochée avec succès de la commande ${targetOrderId.trim()}. La commande est marquée comme payée et l'anomalie est résolue.`);
            setReconcileAnomaly(null);
            setTargetOrderId('');
            setReconcileAuditNote('');
        } catch (err: any) {
            console.error('[PaymentAnomaliesTab] Erreur rapprochement:', err);
            setReconcileError(err.message || 'Échec du rapprochement');
        } finally {
            setReconciling(false);
        }
    };

    const handleSaveStatus = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAnomaly) return;

        setUpdating(true);
        setActionMessage(null);
        try {
            const idToken = await auth?.currentUser?.getIdToken();
            const response = await fetch('/api/admin/payment-anomalies', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken || ''}`,
                },
                body: JSON.stringify({
                    action: 'update_status',
                    anomalyId: selectedAnomaly.id,
                    status: newStatus,
                    auditNote,
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Erreur lors de la mise à jour');
            }

            // Met à jour localement
            setAnomalies(prev => prev.map(item => {
                if (item.id === selectedAnomaly.id) {
                    const existingTrail = item.auditTrail || [];
                    return {
                        ...item,
                        status: newStatus,
                        lastAuditNote: auditNote.trim() || item.lastAuditNote,
                        updatedAt: data.updatedAt,
                        auditTrail: [
                            ...existingTrail,
                            {
                                status: newStatus,
                                auditNote: auditNote.trim() || null,
                                updatedBy: 'Moi (Admin)',
                                updatedAt: data.updatedAt,
                            },
                        ],
                    };
                }
                return item;
            }));

            setActionMessage(`Incident mis à jour avec succès : statut passé à "${getStatusLabel(newStatus)}".`);
            setSelectedAnomaly(null);
            setAuditNote('');
        } catch (err: any) {
            console.error('[PaymentAnomaliesTab] Erreur mise à jour:', err);
            alert(`Erreur : ${err.message}`);
        } finally {
            setUpdating(false);
        }
    };

    const getTypeBadge = (type: string) => {
        switch (type) {
            case 'duplicate_balance_payment':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                        Paiement doublon de solde
                    </span>
                );
            case 'orphaned_balance_session':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        Session orpheline (sans commande)
                    </span>
                );
            case 'invalid_currency':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                        <AlertTriangle className="w-3.5 h-3.5 text-purple-600" />
                        Devise invalide
                    </span>
                );
            case 'amount_mismatch':
                return (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-200">
                        <AlertTriangle className="w-3.5 h-3.5 text-orange-600" />
                        Montant discordant
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800">
                        {type}
                    </span>
                );
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'requires_manual_action':
            case 'requires_investigation':
                return 'Action manuelle requise';
            case 'in_progress':
                return 'Pris en charge';
            case 'resolved':
                return 'Résolu';
            default:
                return status;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'requires_manual_action':
            case 'requires_investigation':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
                        <AlertTriangle className="w-3 h-3" />
                        À traiter
                    </span>
                );
            case 'in_progress':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                        <Clock className="w-3 h-3" />
                        Pris en charge
                    </span>
                );
            case 'resolved':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Résolu
                    </span>
                );
            default:
                return <span className="text-xs text-gray-600">{status}</span>;
        }
    };

    const formatAmount = (item: PaymentAnomaly) => {
        if (typeof item.amountTotal === 'number') {
            return `${(item.amountTotal / 100).toFixed(2)} ${(item.currency || 'eur').toUpperCase()}`;
        }
        if (typeof item.receivedAmountCents === 'number') {
            return `Reçu: ${(item.receivedAmountCents / 100).toFixed(2)} € (attendu: ${((item.expectedAmountCents || 0) / 100).toFixed(2)} €)`;
        }
        return 'N/A';
    };

    const filteredAnomalies = anomalies.filter((a) => {
        if (typeFilter !== 'all' && a.type !== typeFilter) return false;
        if (statusFilter === 'unresolved' && a.status === 'resolved') return false;
        if (statusFilter === 'resolved' && a.status !== 'resolved') return false;
        return true;
    });

    const pendingCount = anomalies.filter(a => a.status === 'requires_manual_action' || a.status === 'requires_investigation').length;
    const inProgressCount = anomalies.filter(a => a.status === 'in_progress').length;
    const resolvedCount = anomalies.filter(a => a.status === 'resolved').length;

    return (
        <div className="space-y-6">
            {/* Bannière de réassurance sécurité */}
            <Alert className="bg-amber-50 border-amber-200 text-amber-900">
                <ShieldAlert className="h-5 w-5 text-amber-600" />
                <AlertTitle className="font-bold">Espace de gestion administrative des anomalies financières</AlertTitle>
                <AlertDescription className="text-sm">
                    Cet écran permet de consigner, examiner et tracer les incidents de paiement (doublons, sessions orphelines, montants ou devises non autorisés).
                    <strong> Aucun remboursement automatique ni mouvement de fonds n&apos;est déclenché depuis cette interface</strong> afin de préserver un contrôle humain absolu.
                </AlertDescription>
            </Alert>

            {/* Statistiques rapides */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="border-none shadow-sm bg-white">
                    <CardContent className="p-5">
                        <div className="text-sm font-medium text-gray-500">Total incidents</div>
                        <div className="text-2xl font-bold font-heading text-gray-900 mt-1">{anomalies.length}</div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm bg-rose-50/60 border border-rose-100">
                    <CardContent className="p-5">
                        <div className="text-sm font-medium text-rose-700">Actions requises</div>
                        <div className="text-2xl font-bold font-heading text-rose-900 mt-1">{pendingCount}</div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm bg-blue-50/60 border border-blue-100">
                    <CardContent className="p-5">
                        <div className="text-sm font-medium text-blue-700">En cours de traitement</div>
                        <div className="text-2xl font-bold font-heading text-blue-900 mt-1">{inProgressCount}</div>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm bg-emerald-50/60 border border-emerald-100">
                    <CardContent className="p-5">
                        <div className="text-sm font-medium text-emerald-700">Incidents résolus</div>
                        <div className="text-2xl font-bold font-heading text-emerald-900 mt-1">{resolvedCount}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Messages de succès / notifications */}
            {actionMessage && (
                <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl text-sm flex justify-between items-center">
                    <span>✓ {actionMessage}</span>
                    <button onClick={() => setActionMessage(null)} className="text-green-600 hover:text-green-900 font-bold ml-4">✕</button>
                </div>
            )}

            {/* Filtres & Actions */}
            <div className="flex flex-wrap gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex flex-wrap gap-3 items-center">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Filtrer par type</label>
                        <select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="bg-gray-50 border border-gray-200 text-gray-800 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-naaya-terracotta"
                        >
                            <option value="all">Tous les types ({anomalies.length})</option>
                            <option value="duplicate_balance_payment">Paiements doublons</option>
                            <option value="orphaned_balance_session">Sessions orphelines</option>
                            <option value="invalid_currency">Devises non autorisées</option>
                            <option value="amount_mismatch">Montants discordants</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Filtrer par statut</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-gray-50 border border-gray-200 text-gray-800 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-naaya-terracotta"
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="unresolved">Non résolus uniquement ({pendingCount + inProgressCount})</option>
                            <option value="resolved">Résolus uniquement ({resolvedCount})</option>
                        </select>
                    </div>
                </div>

                <Button
                    onClick={fetchAnomalies}
                    variant="outline"
                    className="flex items-center gap-2 text-sm text-gray-700 hover:text-naaya-dark"
                    disabled={loading}
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Actualiser
                </Button>
            </div>

            {/* Tableau principal des incidents */}
            <Card className="border-none shadow-sm overflow-hidden bg-white">
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-8 space-y-4">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                        </div>
                    ) : error ? (
                        <div className="p-8 text-center text-red-600 space-y-2">
                            <AlertTriangle className="w-8 h-8 mx-auto" />
                            <p className="font-semibold">{error}</p>
                            <Button onClick={fetchAnomalies} variant="outline" className="mt-2">Réessayer</Button>
                        </div>
                    ) : filteredAnomalies.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                            <p className="font-medium text-base text-gray-700">Aucun incident de paiement à signaler</p>
                            <p className="text-sm mt-1">Tous les paiements enregistrés sont conformes et sans anomalie.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-gray-50/75">
                                    <TableRow>
                                        <TableHead className="font-semibold text-xs text-gray-600">Type d&apos;incident</TableHead>
                                        <TableHead className="font-semibold text-xs text-gray-600">Identifiants (Commande / Stripe)</TableHead>
                                        <TableHead className="font-semibold text-xs text-gray-600">Montant & Client</TableHead>
                                        <TableHead className="font-semibold text-xs text-gray-600">Date détection</TableHead>
                                        <TableHead className="font-semibold text-xs text-gray-600">Statut</TableHead>
                                        <TableHead className="font-semibold text-xs text-gray-600 text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredAnomalies.map((item) => (
                                        <TableRow key={item.id} className="hover:bg-gray-50/50 transition-colors">
                                            <TableCell className="align-top py-4">
                                                <div className="space-y-1.5">
                                                    {getTypeBadge(item.type)}
                                                    {item.actionRequired && (
                                                        <p className="text-xs text-gray-500 italic max-w-xs">{item.actionRequired}</p>
                                                    )}
                                                </div>
                                            </TableCell>

                                            <TableCell className="align-top py-4">
                                                <div className="space-y-1.5 text-xs font-mono text-gray-700">
                                                    {item.orderId && (
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="text-gray-400 font-sans">Commande :</span>
                                                            <span className="font-semibold">{item.orderId}</span>
                                                            <button
                                                                onClick={() => handleCopy(item.orderId || '', `ord-${item.id}`)}
                                                                className="text-gray-400 hover:text-gray-700"
                                                                title="Copier ID commande"
                                                            >
                                                                {copiedId === `ord-${item.id}` ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                                                            </button>
                                                        </div>
                                                    )}
                                                    {item.sessionId && (
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="text-gray-400 font-sans">Session :</span>
                                                            <span className="truncate max-w-[150px]">{item.sessionId}</span>
                                                            <button
                                                                onClick={() => handleCopy(item.sessionId || '', `ses-${item.id}`)}
                                                                className="text-gray-400 hover:text-gray-700"
                                                                title="Copier Session ID"
                                                            >
                                                                {copiedId === `ses-${item.id}` ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                                                            </button>
                                                        </div>
                                                    )}
                                                    {item.paymentIntentId && (
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="text-gray-400 font-sans">Payment Intent :</span>
                                                            <span className="truncate max-w-[150px]">{item.paymentIntentId}</span>
                                                            <button
                                                                onClick={() => handleCopy(item.paymentIntentId || '', `pi-${item.id}`)}
                                                                className="text-gray-400 hover:text-gray-700"
                                                                title="Copier Payment Intent ID"
                                                            >
                                                                {copiedId === `pi-${item.id}` ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>

                                            <TableCell className="align-top py-4">
                                                <div className="space-y-1">
                                                    <div className="font-semibold text-sm text-gray-900">{formatAmount(item)}</div>
                                                    <div className="text-xs text-gray-500">{item.customerEmail || 'E-mail non renseigné'}</div>
                                                </div>
                                            </TableCell>

                                            <TableCell className="align-top py-4 text-xs text-gray-600 whitespace-nowrap">
                                                {item.detectedAt ? new Date(item.detectedAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                                            </TableCell>

                                            <TableCell className="align-top py-4">
                                                <div className="space-y-1.5">
                                                    {getStatusBadge(item.status)}
                                                    {item.lastAuditNote && (
                                                        <p className="text-xs text-gray-600 bg-gray-50 p-1.5 rounded border border-gray-100 max-w-[200px] truncate" title={item.lastAuditNote}>
                                                            📝 {item.lastAuditNote}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>

                                            <TableCell className="align-top py-4 text-right">
                                                <div className="flex flex-col sm:flex-row items-end sm:items-center justify-end gap-1.5">
                                                    {item.type === 'orphaned_balance_session' && item.status !== 'resolved' && (
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleOpenReconcileModal(item)}
                                                            className="text-xs bg-naaya-terracotta hover:bg-[#cb420f] text-white"
                                                        >
                                                            Rapprocher
                                                        </Button>
                                                    )}
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleOpenModal(item)}
                                                        className="text-xs border-gray-200 hover:border-naaya-terracotta hover:text-naaya-terracotta"
                                                    >
                                                        Traiter / Auditer
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Modal de traitement et d'audit administratif */}
            {selectedAnomaly && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <Card className="w-full max-w-xl bg-white shadow-2xl border-none">
                        <CardHeader className="border-b border-gray-100 pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg font-bold font-heading text-gray-900 flex items-center gap-2">
                                    <MessageSquare className="w-5 h-5 text-naaya-terracotta" />
                                    Traitement de l&apos;incident
                                </CardTitle>
                                <button
                                    onClick={() => setSelectedAnomaly(null)}
                                    className="text-gray-400 hover:text-gray-600 text-lg font-bold"
                                >
                                    ✕
                                </button>
                            </div>
                            <CardDescription className="text-xs text-gray-500 mt-1">
                                Identifiant incident : <span className="font-mono text-gray-800">{selectedAnomaly.id}</span>
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="pt-6 space-y-4">
                            {/* Résumé de l'incident */}
                            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 text-xs space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Typologie :</span>
                                    <span>{getTypeBadge(selectedAnomaly.type)}</span>
                                </div>
                                {selectedAnomaly.orderId && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Commande associée :</span>
                                        <span className="font-mono font-semibold">{selectedAnomaly.orderId}</span>
                                    </div>
                                )}
                                {selectedAnomaly.paymentIntentId && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Payment Intent Stripe :</span>
                                        <span className="font-mono">{selectedAnomaly.paymentIntentId}</span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Montant concerné :</span>
                                    <span className="font-semibold text-gray-900">{formatAmount(selectedAnomaly)}</span>
                                </div>
                            </div>

                            {/* Historique d'audit existant */}
                            {selectedAnomaly.auditTrail && selectedAnomaly.auditTrail.length > 0 && (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600">Historique des actions précédentes :</label>
                                    <div className="max-h-32 overflow-y-auto space-y-1 text-xs bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                                        {selectedAnomaly.auditTrail.map((entry, idx) => (
                                            <div key={idx} className="pb-1 border-b border-gray-200/50 last:border-none">
                                                <span className="text-gray-400 font-mono text-[10px]">
                                                    {new Date(entry.updatedAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                                                </span>
                                                {' '}• <span className="font-semibold">{getStatusLabel(entry.status)}</span> par {entry.updatedBy}
                                                {entry.auditNote && <p className="italic text-gray-600 pl-2">« {entry.auditNote} »</p>}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Formulaire de mise à jour du statut */}
                            <form onSubmit={handleSaveStatus} className="space-y-4 pt-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                                        Nouveau statut de traitement :
                                    </label>
                                    <select
                                        value={newStatus}
                                        onChange={(e) => setNewStatus(e.target.value)}
                                        className="w-full bg-white border border-gray-300 text-gray-800 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-naaya-terracotta"
                                    >
                                        <option value="in_progress">Pris en charge (en cours d&apos;analyse)</option>
                                        <option value="resolved">Résolu (incident traité manuellement)</option>
                                        <option value="requires_manual_action">À traiter (remettre en attente)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                                        Note d&apos;audit obligatoire / recommandée :
                                    </label>
                                    <Input
                                        placeholder="Ex: Client remboursé manuellement sur Stripe Dashboard / Vérifié"
                                        value={auditNote}
                                        onChange={(e) => setAuditNote(e.target.value)}
                                        className="w-full text-sm"
                                        autoFocus
                                    />
                                    <p className="text-[11px] text-gray-400 mt-1">
                                        Cette note restera gravée dans l&apos;historique de l&apos;incident avec votre identifiant admin.
                                    </p>
                                </div>

                                <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setSelectedAnomaly(null)}
                                        disabled={updating}
                                    >
                                        Annuler
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="bg-naaya-terracotta hover:bg-[#cb420f] text-white font-medium"
                                        disabled={updating}
                                    >
                                        {updating ? 'Enregistrement...' : 'Enregistrer la note d\'audit'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Modal de rapprochement d'un paiement Stripe orphelin vers une commande */}
            {reconcileAnomaly && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <Card className="w-full max-w-xl bg-white shadow-2xl border-none">
                        <CardHeader className="border-b border-gray-100 pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg font-bold font-heading text-gray-900 flex items-center gap-2">
                                    <ShieldAlert className="w-5 h-5 text-naaya-terracotta" />
                                    Rapprochement d&apos;une session orpheline
                                </CardTitle>
                                <button
                                    onClick={() => setReconcileAnomaly(null)}
                                    className="text-gray-400 hover:text-gray-600 text-lg font-bold"
                                    disabled={reconciling}
                                >
                                    ✕
                                </button>
                            </div>
                            <CardDescription className="text-xs text-gray-500 mt-1">
                                Rapprocher ce paiement Stripe vérifié à la commande Naaya en attente de solde correspondante.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="pt-5 space-y-4">
                            {/* Récapitulatif technique */}
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/80 text-xs space-y-2 font-mono">
                                <div className="flex justify-between">
                                    <span className="text-gray-500 font-sans">Session ID :</span>
                                    <span className="font-semibold text-gray-900">{reconcileAnomaly.sessionId || reconcileAnomaly.id}</span>
                                </div>
                                {reconcileAnomaly.paymentIntentId && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-500 font-sans">Payment Intent :</span>
                                        <span className="font-semibold text-gray-900">{reconcileAnomaly.paymentIntentId}</span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span className="text-gray-500 font-sans">Montant reçu certifié :</span>
                                    <span className="font-semibold text-naaya-terracotta font-sans text-sm">
                                        {formatAmount(reconcileAnomaly)}
                                    </span>
                                </div>
                            </div>

                            {/* Alerte de sécurité */}
                            <Alert className="bg-blue-50 border-blue-200 text-blue-900 text-xs">
                                <AlertTriangle className="h-4 w-4 text-blue-600" />
                                <AlertDescription>
                                    Le serveur vérifiera que la commande cible existe, qu&apos;elle n&apos;est pas déjà payée, et que le montant reçu correspond exactement au solde dû. En cas de doute ou d&apos;écart, le rapprochement sera rejeté.
                                </AlertDescription>
                            </Alert>

                            {reconcileError && (
                                <Alert className="bg-red-50 border-red-200 text-red-900 text-xs">
                                    <AlertTriangle className="h-4 w-4 text-red-600" />
                                    <AlertDescription className="font-semibold">
                                        {reconcileError}
                                    </AlertDescription>
                                </Alert>
                            )}

                            <form onSubmit={handleReconcileSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                                        Identifiant de la commande Naaya cible (orderId) * :
                                    </label>
                                    <Input
                                        placeholder="Ex: cs_test_deposit_... ou id de commande"
                                        value={targetOrderId}
                                        onChange={(e) => setTargetOrderId(e.target.value)}
                                        className="w-full text-sm font-mono"
                                        required
                                        autoFocus
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                                        Note d&apos;audit explicative :
                                    </label>
                                    <Input
                                        placeholder="Ex: Rapprochement suite à vérification des métadonnées Stripe et confirmation client"
                                        value={reconcileAuditNote}
                                        onChange={(e) => setReconcileAuditNote(e.target.value)}
                                        className="w-full text-sm"
                                    />
                                </div>

                                <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setReconcileAnomaly(null)}
                                        disabled={reconciling}
                                    >
                                        Annuler
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="bg-naaya-terracotta hover:bg-[#cb420f] text-white font-medium"
                                        disabled={reconciling}
                                    >
                                        {reconciling ? 'Rapprochement en cours...' : 'Confirmer le rapprochement'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
