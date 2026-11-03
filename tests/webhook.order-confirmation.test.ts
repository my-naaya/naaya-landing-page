import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const {
    buildOrderEmail,
    processOrderConfirmationEmail,
    acquireOrderEmailLock,
    releaseOrderEmailLock,
    finalizeOrderEmailSent,
    resolveCanonicalWithConflictFromHistory,
    getAcceptedAttempts,
    LOCK_DURATION_MS,
} = require("../functions/utils/orderEmail");

describe("Webhook Stripe & Concurrence de l'e-mail de confirmation (Server-Side)", () => {
    let mockStore: Record<string, Record<string, any>> = {};
    let transactionQueue = Promise.resolve();

    // Mock Firestore en mémoire avec support complet des transactions atomiques
    const createMockDb = () => {
        const store = mockStore;

        const getDoc = (col: string, id: string) => {
            const data = store[col]?.[id];
            return {
                id,
                exists: !!data,
                data: () => (data ? { ...data } : undefined),
            };
        };

        const setDoc = (col: string, id: string, data: any, options?: any) => {
            if (!store[col]) store[col] = {};
            if (options?.merge && store[col][id]) {
                store[col][id] = { ...store[col][id], ...data };
            } else {
                store[col][id] = { ...data };
            }
        };

        let dbInstance: any;

        const createDocRef = (colName: string, docId: string) => ({
            _colName: colName,
            _docId: docId,
            get: vi.fn(async () => getDoc(colName, docId)),
            set: vi.fn(async (data: any, options?: any) => setDoc(colName, docId, data, options)),
            collection: (subColName: string) => dbInstance.collection(`${colName}/${docId}/${subColName}`),
        });

        const createColRef = (colName: string) => ({
            _colName: colName,
            doc: (docId: string) => createDocRef(colName, docId),
            get: vi.fn(async () => {
                const subDocs = store[colName] || {};
                const docs = Object.entries(subDocs).map(([id, data]) => ({
                    id,
                    exists: true,
                    data: () => ({ ...data }),
                }));
                return {
                    empty: docs.length === 0,
                    docs,
                    forEach: (callback: any) => docs.forEach(callback),
                };
            }),
        });

        dbInstance = {
            collection: (colName: string) => createColRef(colName),
            runTransaction: vi.fn(async (updateFunction: (transaction: any) => Promise<any>) => {
                // File d'attente pour sérialiser l'exécution des transactions (comportement Firestore)
                const run = async () => {
                    const transaction = {
                        get: vi.fn(async (docRef: any) => {
                            const col = docRef._colName || "order_confirmations";
                            const id = docRef._docId;
                            return getDoc(col, id);
                        }),
                        set: vi.fn(async (docRef: any, data: any, options?: any) => {
                            const col = docRef._colName || "order_confirmations";
                            const id = docRef._docId;
                            return setDoc(col, id, data, options);
                        }),
                    };
                    return await updateFunction(transaction);
                };

                const res = transactionQueue.then(run);
                transactionQueue = res.catch(() => {});
                return res;
            }),
        };

        return dbInstance;
    };

    beforeEach(() => {
        vi.clearAllMocks();
        mockStore = {};
        transactionQueue = Promise.resolve();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("1. Deux traitements réellement concurrents du même sessionId, synchronisés pour reproduire la course", async () => {
        const mockDb = createMockDb();

        // On simule une latence réseau sur l'appel Brevo pour que le second appel arrive pendant que le 1er est en vol
        const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
            await new Promise((resolve) => setTimeout(resolve, 30));
            return {
                ok: true,
                status: 200,
                json: async () => ({ messageId: "brevo-race-win" }),
            } as Response;
        });

        const params = {
            brevoApiKey: "fake_key",
            sessionId: "cs_concurrent_race",
            customerEmail: "famille@naaya.com",
            customerName: "Famille Dupuis",
            amountTotal: 6999,
            items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
            customStory: null,
            db: mockDb as any,
        };

        // Déclenchement de deux requêtes concurrentes en parallèle exact
        const [result1, result2] = await Promise.allSettled([
            processOrderConfirmationEmail(params),
            processOrderConfirmationEmail(params),
        ]);

        // Un seul appel doit avoir réussi l'envoi
        expect(result1.status === "fulfilled" || result2.status === "fulfilled").toBe(true);
        expect(result1.status === "rejected" || result2.status === "rejected").toBe(true);

        const fulfilled = result1.status === "fulfilled" ? result1.value : (result2 as PromiseFulfilledResult<any>).value;
        const rejected = result1.status === "rejected" ? (result1 as PromiseRejectedResult).reason : (result2 as PromiseRejectedResult).reason;

        expect(fulfilled.success).toBe(true);
        expect(fulfilled.messageId).toBe("brevo-race-win");

        // Le second appel concurrent a été bloqué par le verrou atomique
        expect(rejected.code).toBe("LOCK_HELD");

        // Brevo n'a été contacté STRICTEMENT qu'une seule fois
        expect(fetchSpy).toHaveBeenCalledTimes(1);

        // L'état final dans Firestore est 'sent'
        expect(mockStore["order_confirmations"]["cs_concurrent_race"].status).toBe("sent");
    });

    it("2. Rejeu séquentiel après un e-mail déjà marqué sent", async () => {
        const mockDb = createMockDb();

        // Document déjà validé et envoyé
        mockStore["order_confirmations"] = {
            "cs_test_already_sent": {
                sessionId: "cs_test_already_sent",
                status: "sent",
                sentAt: new Date().toISOString(),
                messageId: "existing-msg-456",
            },
        };

        const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ messageId: "brevo-mock-never-called" }),
        } as Response);

        const result = await processOrderConfirmationEmail({
            brevoApiKey: "fake_key",
            sessionId: "cs_test_already_sent",
            customerEmail: "parent@test.com",
            customerName: "Camille",
            amountTotal: 6999,
            items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
            customStory: null,
            db: mockDb as any,
        });

        expect(result.success).toBe(true);
        expect(result.alreadySent).toBe(true);
        expect(result.messageId).toBe("existing-msg-456");
        // Aucun appel à Brevo
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("3. Échec Brevo avant acceptation puis reprise", async () => {
        const mockDb = createMockDb();

        // 1er essai : Brevo renvoie 500
        const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
            ok: false,
            status: 500,
            json: async () => ({ message: "Internal server error" }),
        } as Response);

        const params = {
            brevoApiKey: "fake_key",
            sessionId: "cs_retry_recovery",
            customerEmail: "parent@test.com",
            customerName: "Alex",
            amountTotal: 6999,
            items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
            customStory: null,
            db: mockDb as any,
        };

        await expect(processOrderConfirmationEmail(params)).rejects.toThrow("Brevo HTTP 500");

        // Le verrou a été libéré (lockedUntilMs = 0 et status = 'failed')
        const docAfterFail = mockStore["order_confirmations"]["cs_retry_recovery"];
        expect(docAfterFail.status).toBe("failed");
        expect(docAfterFail.lockedUntilMs).toBe(0);

        // 2e essai (reprise lors du rejeu Stripe) : Brevo fonctionne
        fetchSpy.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => ({ messageId: "msg-recovered" }),
        } as Response);

        const retryResult = await processOrderConfirmationEmail(params);
        expect(retryResult.success).toBe(true);
        expect(retryResult.alreadySent).toBe(false);
        expect(retryResult.messageId).toBe("msg-recovered");

        expect(mockStore["order_confirmations"]["cs_retry_recovery"].status).toBe("sent");
    });

    it("4. Acceptation Brevo suivie d’un échec d’écriture Firestore (Gestion état ambigu)", async () => {
        const mockDb = createMockDb();

        // Brevo accepte la requête
        const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => ({ messageId: "brevo-accepted-123" }),
        } as Response);

        let transactionCallCount = 0;
        const originalRunTx = mockDb.runTransaction;
        mockDb.runTransaction = vi.fn(async (fn: any) => {
            transactionCallCount++;
            // 1er appel : acquisition du verrou (réussite)
            if (transactionCallCount === 1) {
                return originalRunTx(fn);
            }
            // 2e appel : tentative de finalisation du statut 'sent' dans Firestore (échec simulé)
            if (transactionCallCount === 2) {
                throw new Error("Firestore write unavailable (network partition)");
            }
            // 3e appel : enregistrement de l'état ambigu
            return originalRunTx(fn);
        });

        const params = {
            brevoApiKey: "fake_key",
            sessionId: "cs_ambiguous_flow",
            customerEmail: "parent@test.com",
            customerName: "Julie",
            amountTotal: 6999,
            items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
            customStory: null,
            db: mockDb as any,
        };

        // L'appel lève l'erreur Firestore pour avertir la surveillance
        await expect(processOrderConfirmationEmail(params)).rejects.toThrow("Firestore write unavailable");

        // L'état est marqué comme ambigu dans Firestore pour éviter tout doublon
        const docState = mockStore["order_confirmations"]["cs_ambiguous_flow"];
        expect(docState.status).toBe("ambiguous");
        expect(docState.lastError).toContain("Brevo accepted (brevo-accepted-123)");

        // Un rejeu ultérieur détecte l'état ambigu et refuse d'envoyer un second e-mail
        fetchSpy.mockClear();
        const replayResult = await processOrderConfirmationEmail(params);
        expect(replayResult.ambiguous).toBe(true);
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("5. Expiration d’un verrou et reprise", async () => {
        const mockDb = createMockDb();

        // Verrou posé dans le passé (travailleur précédent mort / timeout dépassé)
        mockStore["order_confirmations"] = {
            "cs_expired_lock": {
                sessionId: "cs_expired_lock",
                status: "sending",
                attemptId: "old-crashed-worker-uuid",
                lockedUntilMs: Date.now() - 5000, // Expiré il y a 5 secondes
                attemptsCount: 1,
            },
        };

        vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => ({ messageId: "msg-after-lock-expired" }),
        } as Response);

        const result = await processOrderConfirmationEmail({
            brevoApiKey: "fake_key",
            sessionId: "cs_expired_lock",
            customerEmail: "reprise@test.com",
            customerName: "Thomas",
            amountTotal: 6999,
            items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
            customStory: null,
            db: mockDb as any,
        });

        expect(result.success).toBe(true);
        expect(result.messageId).toBe("msg-after-lock-expired");

        // Le document a été récupéré et mis à jour avec le nouveau statut 'sent' et un attemptId différent
        const updatedDoc = mockStore["order_confirmations"]["cs_expired_lock"];
        expect(updatedDoc.status).toBe("sent");
        expect(updatedDoc.attemptId).not.toBe("old-crashed-worker-uuid");
        expect(updatedDoc.attemptsCount).toBe(2);
    });

    it("6. Traitement concurrent où l’ancien propriétaire du verrou ne peut pas écraser l’état de la nouvelle tentative (Fencing token)", async () => {
        const mockDb = createMockDb();

        // Une nouvelle tentative 'attempt-newer' est désormais active sur la session
        mockStore["order_confirmations"] = {
            "cs_fencing_test": {
                sessionId: "cs_fencing_test",
                status: "sending",
                attemptId: "attempt-newer-456",
                lockedUntilMs: Date.now() + 60000,
            },
        };

        // L'ancienne tentative 'attempt-stale-123' se réveille en retard et tente de libérer ou marquer failed
        const releaseResult = await releaseOrderEmailLock({
            db: mockDb as any,
            sessionId: "cs_fencing_test",
            attemptId: "attempt-stale-123", // Périmé !
            error: new Error("Late failure from stale worker"),
            ambiguous: false,
        });

        // La libération a été refusée par la protection de token (fencing)
        expect(releaseResult.released).toBe(false);
        expect(releaseResult.reason).toBe("fencing_token_mismatch");

        // Le document n'a PAS été corrompu et appartient toujours à 'attempt-newer-456'
        expect(mockStore["order_confirmations"]["cs_fencing_test"].attemptId).toBe("attempt-newer-456");
        expect(mockStore["order_confirmations"]["cs_fencing_test"].status).toBe("sending");
    });

    it("7. Interaction avec stripe_events pour vérifier qu’un échec récupérable ne bloque pas définitivement l’e-mail", async () => {
        const mockDb = createMockDb();
        const eventId = "evt_stripe_test_retry";
        const sessionId = "cs_stripe_retry_session";

        // Simulation du contrôleur handleStripeWebhook
        async function simulateWebhookHandler(triggerBrevoSuccess: boolean) {
            const db = mockDb;
            const eventRef = db.collection("stripe_events").doc(eventId);
            const eventDoc = await eventRef.get();

            // Si déjà marqué terminé, retour immédiat 200
            if (eventDoc.exists && eventDoc.data()?.status === "completed") {
                return { httpStatus: 200, body: { received: true, alreadyProcessed: true } };
            }

            try {
                // Appel Brevo
                if (!triggerBrevoSuccess) {
                    throw new Error("Brevo HTTP 503: Service Unavailable");
                }

                await processOrderConfirmationEmail({
                    brevoApiKey: "fake_key",
                    sessionId,
                    customerEmail: "client@test.com",
                    customerName: "Sam",
                    amountTotal: 6999,
                    items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
                    customStory: null,
                    db: mockDb as any,
                });

                // Marquer stripe_events seulement en cas de succès total
                await eventRef.set({
                    status: "completed",
                    processedAt: new Date().toISOString(),
                });

                return { httpStatus: 200, body: { received: true } };
            } catch (err: any) {
                // Réponse 500 retournée à Stripe en cas d'erreur
                return { httpStatus: 500, error: err.message };
            }
        }

        // 1er passage : échec Brevo
        const response1 = await simulateWebhookHandler(false);
        expect(response1.httpStatus).toBe(500);

        // stripe_events N'EST PAS marqué completed
        const eventDocAfterFail = mockStore["stripe_events"]?.[eventId];
        expect(eventDocAfterFail?.status).not.toBe("completed");

        // 2e passage (rejeu Stripe automatique) : Brevo refonctionne
        vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => ({ messageId: "msg-stripe-replay-win" }),
        } as Response);

        const response2 = await simulateWebhookHandler(true);
        expect(response2.httpStatus).toBe(200);

        // Maintenant stripe_events est marqué completed
        expect(mockStore["stripe_events"][eventId].status).toBe("completed");
        expect(mockStore["order_confirmations"][sessionId].status).toBe("sent");

        // 3e passage (rejeu Stripe superflu) : ignoré immédiatement
        const response3 = await simulateWebhookHandler(true);
        expect(response3.httpStatus).toBe(200);
        expect(response3.body?.alreadyProcessed).toBe(true);
    });

    it("8. Préservation de l'histoire personnalisée et personnalisation du sujet d'e-mail", () => {
        const customStory = {
            childName: "Aby",
            storyTitle: "Le Baobab Enchanté",
            storyText: "Il était une fois une petite fille curieuse...",
            culture: "Afrique",
            theme: "Courage",
        };

        const { emailSubject, emailHtml } = buildOrderEmail({
            sessionId: "cs_test_aby",
            cleanEmail: "maman@naaya.com",
            customerName: "Fatou",
            items: [{ name: "Boîte naaya (Personnalisée)", price: 69.99, quantity: 1 }],
            customStory,
        });

        expect(emailSubject).toBe("✨ Commande confirmée : l'aventure de Aby commence !");
        expect(emailHtml).toContain("Le Baobab Enchanté");
        expect(emailHtml).toContain("Aby");
        expect(emailHtml).toContain("Afrique");
        expect(emailHtml).toContain("Courage");
        expect(emailHtml).toContain("Il était une fois une petite fille curieuse...");
    });

    it("9. Fencing strict : une ancienne tentative A ne peut pas écraser le verrou ni l’état de B", async () => {
        const mockDb = createMockDb();
        const sessionId = "cs_fencing_a_vs_b";

        // B détient actuellement le verrou actif
        mockStore["order_confirmations"] = {
            [sessionId]: {
                sessionId,
                status: "sending",
                attemptId: "attempt-B-active",
                customerEmail: "famille@naaya.com",
                lockedUntilMs: Date.now() + 60000,
            },
        };

        // A (tentative périmée) tente de finaliser son acceptation
        const finalizeA = await finalizeOrderEmailSent({
            db: mockDb as any,
            sessionId,
            attemptId: "attempt-A-stale",
            cleanEmail: "famille@naaya.com",
            customerName: "Parent",
            amountTotal: 6999,
            items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
            messageId: "msg-from-A",
        });

        // 1. A est reconnue comme périmée
        expect(finalizeA.success).toBe(false);
        expect(finalizeA.stale).toBe(true);
        expect(finalizeA.reason).toBe("stale_attempt");
        expect(finalizeA.attemptId).toBe("attempt-A-stale");

        // 2. Le document canonique n'a PAS été écrasé par A et appartient toujours à B
        const canonicalDoc = mockStore["order_confirmations"][sessionId];
        expect(canonicalDoc.attemptId).toBe("attempt-B-active");
        expect(canonicalDoc.status).toBe("sending");

        // 3. L'acceptation de A est consignée dans son propre sous-document attempts/attempt-A-stale
        const attemptADoc = mockStore[`order_confirmations/${sessionId}/attempts`]?.["attempt-A-stale"];
        expect(attemptADoc).toBeDefined();
        expect(attemptADoc.status).toBe("accepted");
        expect(attemptADoc.messageId).toBe("msg-from-A");
        expect(attemptADoc.isStale).toBe(true);
        // Vérification de la non-exposition PII (RGPD) : absence de customerEmail
        expect(attemptADoc.customerEmail).toBeUndefined();

        // 4. A ne peut pas non plus libérer le verrou de B
        const releaseA = await releaseOrderEmailLock({
            db: mockDb as any,
            sessionId,
            attemptId: "attempt-A-stale",
            error: new Error("late error from A"),
        });
        expect(releaseA.released).toBe(false);
        expect(releaseA.reason).toBe("fencing_token_mismatch");
        expect(mockStore["order_confirmations"][sessionId].attemptId).toBe("attempt-B-active");
    });

    it("10. Détection préventive : si A a été acceptée et que B n’a pas encore appelé Brevo, B détecte cette acceptation et n’envoie pas de second e-mail", async () => {
        const mockDb = createMockDb();
        const sessionId = "cs_prior_accepted_check";

        // Historique : la tentative A a été acceptée tardivement
        mockStore[`order_confirmations/${sessionId}/attempts`] = {
            "attempt-A-done": {
                attemptId: "attempt-A-done",
                sessionId,
                status: "accepted",
                messageId: "msg-from-attempt-A",
                acceptedAt: new Date(Date.now() - 5000).toISOString(),
            },
        };

        // Verrou principal expiré ou en reprise
        mockStore["order_confirmations"] = {
            [sessionId]: {
                sessionId,
                status: "sending",
                attemptId: "old-stale-token",
                lockedUntilMs: Date.now() - 1000,
            },
        };

        const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ messageId: "brevo-mock-never-called" }),
        } as Response);

        const resultB = await processOrderConfirmationEmail({
            brevoApiKey: "fake_key",
            sessionId,
            customerEmail: "famille@naaya.com",
            customerName: "Camille",
            amountTotal: 6999,
            items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
            customStory: null,
            db: mockDb as any,
        });

        // 1. Brevo n'a JAMAIS été appelé par B
        expect(fetchSpy).not.toHaveBeenCalled();

        // 2. Le résultat indique la réconciliation sans second envoi
        expect(resultB.success).toBe(true);
        expect(resultB.alreadySent).toBe(true);
        expect(resultB.status).toBe("sent_with_conflict");
        expect(resultB.messageId).toBe("msg-from-attempt-A");
        expect(resultB.duplicateRisk).toBe(false);
        expect(resultB.resolvedFromHistory).toBe(true);

        // 3. Le document canonique est à jour avec sent_with_conflict sans écraser l'historique
        const canonicalDoc = mockStore["order_confirmations"][sessionId];
        expect(canonicalDoc.status).toBe("sent_with_conflict");
        expect(canonicalDoc.messageId).toBe("msg-from-attempt-A");
        expect(canonicalDoc.duplicateRisk).toBe(false);

        // 4. L'historique d'A est intact et la tentative de B est également tracée
        expect(mockStore[`order_confirmations/${sessionId}/attempts`]["attempt-A-done"].messageId).toBe("msg-from-attempt-A");
        const attemptBDoc = mockStore[`order_confirmations/${sessionId}/attempts`][resultB.attemptId || canonicalDoc.attemptId];
        expect(attemptBDoc?.status).toBe("reconciled_without_send");
        // Absence de customerEmail dans attempts/
        expect(attemptBDoc?.customerEmail).toBeUndefined();
    });

    it("11. Conflit en vol (in-flight) : si B a déjà appelé Brevo, le résultat de chaque tentative est conservé et le risque de doublon n’est pas masqué", async () => {
        const mockDb = createMockDb();
        const sessionId = "cs_inflight_double_send";

        // B détient le verrou actif
        mockStore["order_confirmations"] = {
            [sessionId]: {
                sessionId,
                status: "sending",
                attemptId: "attempt-B-active",
                lockedUntilMs: Date.now() + 60000,
            },
        };

        // Pendant le vol réseau de B, la tentative A a été acceptée et consignée dans attempts/
        mockStore[`order_confirmations/${sessionId}/attempts`] = {
            "attempt-A-delayed": {
                attemptId: "attempt-A-delayed",
                sessionId,
                status: "accepted",
                messageId: "msg-A-delayed",
                acceptedAt: new Date(Date.now() - 2000).toISOString(),
            },
        };

        // B termine également son appel Brevo avec succès
        const resultB = await finalizeOrderEmailSent({
            db: mockDb as any,
            sessionId,
            attemptId: "attempt-B-active",
            cleanEmail: "famille@naaya.com",
            customerName: "Camille",
            amountTotal: 6999,
            items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
            messageId: "msg-B-success",
        });

        // 1. Statut avec conflit et risque de doublon explicitement déclaré
        expect(resultB.success).toBe(true);
        expect(resultB.status).toBe("sent_with_conflict");
        expect(resultB.duplicateRisk).toBe(true);
        expect(resultB.messageId).toBe("msg-B-success");
        expect(resultB.conflictingAttempts).toHaveLength(1);
        expect(resultB.conflictingAttempts[0].messageId).toBe("msg-A-delayed");

        // 2. Le document canonique conserve les deux informations sans les masquer
        const canonicalDoc = mockStore["order_confirmations"][sessionId];
        expect(canonicalDoc.status).toBe("sent_with_conflict");
        expect(canonicalDoc.duplicateRisk).toBe(true);
        expect(canonicalDoc.messageId).toBe("msg-B-success");
        expect(canonicalDoc.conflictingMessageIds).toContain("msg-A-delayed");

        // 3. Les deux documents de tentative existent dans l'historique sans customerEmail (RGPD)
        const attemptsStore = mockStore[`order_confirmations/${sessionId}/attempts`];
        expect(attemptsStore["attempt-A-delayed"].messageId).toBe("msg-A-delayed");
        expect(attemptsStore["attempt-A-delayed"].customerEmail).toBeUndefined();
        expect(attemptsStore["attempt-B-active"].messageId).toBe("msg-B-success");
        expect(attemptsStore["attempt-B-active"].customerEmail).toBeUndefined();
    });

    it("12. Résilience et sécurité : une erreur lors de l’écriture de l’historique d’A est traitée explicitement et ne marque pas silencieusement la commande comme confirmée", async () => {
        const mockDb = createMockDb();
        const sessionId = "cs_stale_history_failure";

        // B détient le verrou
        mockStore["order_confirmations"] = {
            [sessionId]: {
                sessionId,
                status: "sending",
                attemptId: "attempt-B-holder",
                lockedUntilMs: Date.now() + 60000,
            },
        };

        // Simulation d'une panne Firestore lors de l'écriture dans attempts
        const originalRunTx = mockDb.runTransaction;
        mockDb.runTransaction = vi.fn(async (updateFunction: any) => {
            return originalRunTx(async (transaction: any) => {
                const originalSet = transaction.set;
                transaction.set = (docRef: any, data: any, options: any) => {
                    if (docRef._colName?.includes("attempts")) {
                        throw new Error("Disk quota exceeded on attempts subcollection");
                    }
                    return originalSet(docRef, data, options);
                };
                return updateFunction(transaction);
            });
        });

        // A tente de finaliser mais l'écriture dans attempts/ échoue
        await expect(
            finalizeOrderEmailSent({
                db: mockDb as any,
                sessionId,
                attemptId: "attempt-A-failing",
                cleanEmail: "client@naaya.com",
                customerName: "Alex",
                amountTotal: 6999,
                items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
                messageId: "msg-unrecorded",
            })
        ).rejects.toThrow("Disk quota exceeded on attempts subcollection");

        // Le document canonique n'a pas été marqué confirmé silencieusement
        const canonicalDoc = mockStore["order_confirmations"][sessionId];
        expect(canonicalDoc.status).toBe("sending");
        expect(canonicalDoc.attemptId).toBe("attempt-B-holder");
        expect(canonicalDoc.status).not.toBe("sent");
    });

    it("13. Blocage strict si lecture de attempts/ échoue : ne continue jamais vers l'appel Brevo", async () => {
        const mockDb = createMockDb();
        const sessionId = "cs_history_read_failure";

        mockStore["order_confirmations"] = {
            [sessionId]: {
                sessionId,
                status: "failed",
                attemptId: "old-failed-token",
                lockedUntilMs: 0,
            },
        };

        // Forcer une panne de lecture sur la sous-collection attempts/
        const originalCol = mockDb.collection;
        mockDb.collection = (colName: string) => {
            const colRef = originalCol(colName);
            if (colName === `order_confirmations/${sessionId}/attempts`) {
                colRef.get = vi.fn().mockRejectedValue(new Error("Firestore partition error: cannot read attempts/"));
            }
            return colRef;
        };

        const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ messageId: "brevo-mock-never-called" }),
        } as Response);

        // L'appel doit être immédiatement rejeté et l'erreur propagée
        await expect(
            processOrderConfirmationEmail({
                brevoApiKey: "fake_key",
                sessionId,
                customerEmail: "famille@naaya.com",
                customerName: "Camille",
                amountTotal: 6999,
                items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
                customStory: null,
                db: mockDb as any,
            })
        ).rejects.toThrow("Firestore partition error: cannot read attempts/");

        // Brevo n'a JAMAIS été appelé sans avoir pu vérifier l'historique
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("14. Test synchronisé : B lit d'abord un historique vide, puis A obtient une acceptation Brevo et l'inscrit dans son historique", async () => {
        // --- Cas 1 : L'appel Brevo de B peut encore être évité ---
        {
            const mockDb = createMockDb();
            const sessionId = "cs_sync_race_avoidable";

            let attemptsReadCount = 0;
            const originalCol = mockDb.collection;
            mockDb.collection = (colName: string) => {
                const colRef = originalCol(colName);
                if (colName === `order_confirmations/${sessionId}/attempts`) {
                    const originalGet = colRef.get;
                    colRef.get = vi.fn(async () => {
                        attemptsReadCount++;
                        if (attemptsReadCount === 1) {
                            // 1ère lecture par B au début : l'historique est encore VIDE
                            return { empty: true, docs: [], forEach: () => {} };
                        } else {
                            // Entre-temps, A a obtenu son acceptation Brevo et l'a consignée dans attempts/
                            mockStore[`order_confirmations/${sessionId}/attempts`] = {
                                "attempt-A-interleaved": {
                                    attemptId: "attempt-A-interleaved",
                                    sessionId,
                                    status: "accepted",
                                    messageId: "msg-from-A-sync",
                                    acceptedAt: new Date().toISOString(),
                                },
                            };
                            return originalGet();
                        }
                    });
                }
                return colRef;
            };

            const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ messageId: "brevo-mock-never-called" }),
        } as Response);

            const resultB = await processOrderConfirmationEmail({
                brevoApiKey: "fake_key",
                sessionId,
                customerEmail: "famille@naaya.com",
                customerName: "Camille",
                amountTotal: 6999,
                items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
                customStory: null,
                db: mockDb as any,
            });

            // B a pu éviter le second envoi de justesse grâce au contrôle ultime avant le réseau
            expect(fetchSpy).not.toHaveBeenCalled();
            expect(resultB.success).toBe(true);
            expect(resultB.status).toBe("sent_with_conflict");
            expect(resultB.duplicateRisk).toBe(false);
            expect(resultB.messageId).toBe("msg-from-A-sync");

            const canonical = mockStore["order_confirmations"][sessionId];
            expect(canonical.status).toBe("sent_with_conflict");
            expect(canonical.duplicateRisk).toBe(false);

            // Vérification de non-exposition de customerEmail dans attempts/
            const attemptADoc = mockStore[`order_confirmations/${sessionId}/attempts`]["attempt-A-interleaved"];
            expect(attemptADoc.customerEmail).toBeUndefined();
            const attemptBDoc = mockStore[`order_confirmations/${sessionId}/attempts`][resultB.attemptId || canonical.attemptId];
            expect(attemptBDoc.customerEmail).toBeUndefined();
        }

        // --- Cas 2 : L'appel Brevo de B est déjà parti sur le réseau (in-flight) ---
        {
            const mockDb = createMockDb();
            const sessionId = "cs_sync_race_inflight";

            // A a déjà envoyé et validé
            mockStore[`order_confirmations/${sessionId}/attempts`] = {
                "attempt-A-racing": {
                    attemptId: "attempt-A-racing",
                    sessionId,
                    status: "accepted",
                    messageId: "msg-A-inflight-race",
                    acceptedAt: new Date(Date.now() - 1000).toISOString(),
                },
            };

            mockStore["order_confirmations"] = {
                [sessionId]: {
                    sessionId,
                    status: "sending",
                    attemptId: "attempt-B-holder",
                    lockedUntilMs: Date.now() + 60000,
                },
            };

            // L'appel de B a déjà été émis vers Brevo et accepté
            const finalizeB = await finalizeOrderEmailSent({
                db: mockDb as any,
                sessionId,
                attemptId: "attempt-B-holder",
                cleanEmail: "famille@naaya.com",
                customerName: "Camille",
                amountTotal: 6999,
                items: [{ name: "Boîte naaya", price: 69.99, quantity: 1 }],
                messageId: "msg-B-inflight-race",
            });

            // L'appel étant déjà parti, on ne prétend pas pouvoir l'annuler :
            // les deux résultats sont conservés et le risque de doublon est formellement signalé
            expect(finalizeB.success).toBe(true);
            expect(finalizeB.status).toBe("sent_with_conflict");
            expect(finalizeB.duplicateRisk).toBe(true);
            expect(finalizeB.messageId).toBe("msg-B-inflight-race");
            expect(finalizeB.conflictingAttempts[0].messageId).toBe("msg-A-inflight-race");

            const canonical = mockStore["order_confirmations"][sessionId];
            expect(canonical.status).toBe("sent_with_conflict");
            expect(canonical.duplicateRisk).toBe(true);
            expect(canonical.conflictingMessageIds).toContain("msg-A-inflight-race");

            // Absence stricte de customerEmail dans attempts/
            const storeAttempts = mockStore[`order_confirmations/${sessionId}/attempts`];
            expect(storeAttempts["attempt-A-racing"].customerEmail).toBeUndefined();
            expect(storeAttempts["attempt-B-holder"].customerEmail).toBeUndefined();
        }
    });
});
