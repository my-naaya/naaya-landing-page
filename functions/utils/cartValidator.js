/**
 * Utilitaires de validation certifiée serveur pour le panier, les produits et la livraison naaya.
 * Garantit la conformité stricte aux CGV naaya (Art. 4, 5 et 7) :
 * - Certification des prix serveur uniquement (0 confiance dans le client)
 * - Harmonisation des stocks physiques (stock_quantity et stock)
 * - Exclusion stricte des paniers mixtes pour l'acompte de réservation de 30 €
 * - Grille tarifaire de livraison par pays et gratuité dès 80 € en France métropolitaine
 */

const CERTIFIED_SERVER_PRODUCTS = {
    "boite-histoire-naaya": {
        id: "boite-histoire-naaya",
        slug: "boite-histoire-naaya",
        name: "La Boîte à Histoires naaya",
        price: 69.99,
        stock: 1000,
        stock_quantity: 1000,
        description: "Conteur d'histoires interactif, sans écran et sans ondes pour les enfants de 3 à 10 ans. Fabriqué en France.",
        main_image: "https://my-naaya.com/assets/header-child.webp",
        status: "published",
    },
    "acompte-boite-naaya": {
        id: "acompte-boite-naaya",
        slug: "acompte-boite-naaya",
        name: "Acompte réservation - La boîte à histoires naaya (30 €)",
        price: 30.00,
        stock: 1000,
        stock_quantity: 1000,
        description: "Acompte de réservation prioritaire pour la boîte à histoires naaya sans écran et sans ondes (30 € versés à la commande, solde manuel de 39,99 € appelé avant expédition selon CGV art. 5).",
        main_image: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54",
        status: "published",
    },
    "carte-conte-afrique": {
        id: "carte-conte-afrique",
        slug: "carte-conte-afrique",
        name: "Carte conte : L'Afrique enchantée",
        price: 14.90,
        stock: 500,
        stock_quantity: 500,
        description: "Une aventure sonore à travers les légendes et mythes du continent africain.",
        main_image: "https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&q=80&w=800",
        status: "published",
    },
    "housse-protection-voyage": {
        id: "housse-protection-voyage",
        slug: "housse-protection-voyage",
        name: "Housse de protection voyage",
        price: 19.90,
        stock: 300,
        stock_quantity: 300,
        description: "Emmenez naaya partout avec vous grâce à cette housse de protection renforcée.",
        main_image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800",
        status: "published",
    },
};

const EU_COUNTRY_CODES = [
    "BE", "LU", "DE", "ES", "IT", "NL", "PT", "AT", "IE", "GR",
    "FI", "SE", "DK", "PL", "CZ", "SK", "HU", "RO", "BG", "HR",
    "SI", "EE", "LV", "LT", "CY", "MT"
];

const FREE_SHIPPING_THRESHOLD = 80;

/**
 * Calcule les frais de livraison applicables selon le pays et le sous-total.
 */
function calculateShippingFeeForCountry(countryCode, subtotal = 0, isDepositOnly = false) {
    if (isDepositOnly) {
        return {
            countryCode: String(countryCode || "FR").toUpperCase().trim(),
            fee: 0,
            feeCents: 0,
            isFreeShipping: false,
            label: "Livraison précommande (reportée au solde de 39,99 €)",
        };
    }

    const raw = String(countryCode || "FR").toUpperCase().trim();
    if (raw === "FR" || raw === "MC") {
        const isFree = subtotal >= FREE_SHIPPING_THRESHOLD;
        return {
            countryCode: raw,
            fee: isFree ? 0 : 4.90,
            feeCents: isFree ? 0 : 490,
            isFreeShipping: isFree,
            label: isFree ? "Livraison standard offerte (France & Monaco)" : "France métropolitaine & Monaco (4,90 €)",
        };
    }

    if (EU_COUNTRY_CODES.includes(raw)) {
        return {
            countryCode: raw,
            fee: 12.60,
            feeCents: 1260,
            isFreeShipping: false,
            label: `Union Européenne - ${raw} (12,60 €)`,
        };
    }

    return {
        countryCode: raw,
        fee: 14.90,
        feeCents: 1490,
        isFreeShipping: false,
        label: `International - ${raw} (14,90 €)`,
    };
}

/**
 * Résout les données officielles d'une liste d'articles à partir de Firestore,
 * avec repli sur le catalogue certifié serveur en mémoire.
 */
async function resolveProducts({ items, db }) {
    const productDataMap = new Map();
    const missingSlugs = [];

    if (!items || !Array.isArray(items) || items.length === 0) {
        return productDataMap;
    }

    const cleanItems = items
        .filter(it => it && typeof it === "object" && typeof it.id === "string" && it.id.trim().length > 0)
        .slice(0, 50);

    if (cleanItems.length === 0) {
        return productDataMap;
    }

    if (db) {
        try {
            const docRefs = [];
            for (const item of cleanItems) {
                const lookupId = item.id.startsWith("boite-naaya") ? "boite-histoire-naaya" : item.id;
                docRefs.push(db.collection("products").doc(lookupId));
            }

            if (docRefs.length > 0) {
                let docSnapshots = [];
                if (typeof db.getAll === "function") {
                    docSnapshots = await db.getAll(...docRefs);
                } else {
                    docSnapshots = await Promise.all(docRefs.map(ref => ref.get()));
                }

                docSnapshots.forEach((snap, index) => {
                    const itemId = cleanItems[index].id;
                    if (snap.exists) {
                        productDataMap.set(itemId, snap.data());
                    } else if (CERTIFIED_SERVER_PRODUCTS[itemId]) {
                        productDataMap.set(itemId, CERTIFIED_SERVER_PRODUCTS[itemId]);
                    } else {
                        missingSlugs.push(itemId);
                    }
                });
            }

            if (missingSlugs.length > 0) {
                const uniqueMissingSlugs = [...new Set(missingSlugs)];
                for (const chunk of [uniqueMissingSlugs.slice(0, 30)]) {
                    try {
                        const productsQuery = await db.collection("products")
                            .where("slug", "in", chunk)
                            .get();
                        productsQuery.forEach(doc => {
                            const data = doc.data();
                            if (data.slug) productDataMap.set(data.slug, data);
                            productDataMap.set(doc.id, data);
                        });
                    } catch (e) {
                        // ignore query error on fallback
                    }

                    try {
                        const templatesQuery = await db.collection("storyTemplates")
                            .where("slug", "in", chunk)
                            .get();
                        templatesQuery.forEach(doc => {
                            const data = doc.data();
                            const normalized = {
                                name: data.title || data.titre || data.name,
                                price: data.price ?? data.prix,
                                main_image: data.coverImage || data.cover_image || data.image_url,
                                slug: data.slug || doc.id,
                                stock: 9999,
                                stock_quantity: 9999,
                            };
                            if (data.slug) productDataMap.set(data.slug, normalized);
                            productDataMap.set(doc.id, normalized);
                        });
                    } catch (e) {
                        // ignore query error on fallback
                    }

                    try {
                        const audiosQuery = await db.collection("audios")
                            .where("slug", "in", chunk)
                            .get();
                        audiosQuery.forEach(doc => {
                            const data = doc.data();
                            const normalized = {
                                name: data.title || data.titre || data.name,
                                price: data.price ?? data.prix,
                                main_image: data.cover_image || data.image_url || data.coverImage,
                                slug: data.slug || doc.id,
                                stock: 9999,
                                stock_quantity: 9999,
                            };
                            if (data.slug) productDataMap.set(data.slug, normalized);
                            productDataMap.set(doc.id, normalized);
                        });
                    } catch (e) {
                        // ignore query error on fallback
                    }
                }
            }
        } catch (dbErr) {
            console.warn("[cartValidator] Firestore indisponible, utilisation du repli certifié:", dbErr.message);
        }
    }

    // Repli de sécurité avec CERTIFIED_SERVER_PRODUCTS
    for (const item of cleanItems) {
        const normalizedId = item.id.startsWith("boite-naaya") ? "boite-histoire-naaya" : item.id;
        if (!productDataMap.has(item.id)) {
            if (CERTIFIED_SERVER_PRODUCTS[item.id]) {
                productDataMap.set(item.id, CERTIFIED_SERVER_PRODUCTS[item.id]);
            } else if (CERTIFIED_SERVER_PRODUCTS[normalizedId]) {
                productDataMap.set(item.id, CERTIFIED_SERVER_PRODUCTS[normalizedId]);
            }
        }
    }

    return productDataMap;
}

/**
 * Logique pure de validation d'un panier soumis par le client.
 * Vérifie l'existence des produits, la validité des prix réels, les stocks disponibles,
 * l'interdiction du panier mixte (acompte 30 € vs produits standards) et calcule la livraison.
 */
async function handleValidateCartLogic({ items, shippingCountry = "FR", db = null }) {
    const validItems = Array.isArray(items)
        ? items.filter(it => it && typeof it === "object" && typeof it.id === "string" && it.id.trim().length > 0)
        : [];

    if (validItems.length === 0) {
        return {
            statusCode: 400,
            body: {
                success: false,
                valid: false,
                error: "Le panier est vide ou ne contient aucun article valide.",
                issues: [{ code: "EMPTY_CART", message: "Le panier est vide." }],
                items: [],
                subtotal: 0,
                shippingFee: 0,
                isFreeShipping: false,
                total: 0,
            },
        };
    }

    if (validItems.length > 50) {
        return {
            statusCode: 400,
            body: {
                success: false,
                valid: false,
                error: "Le panier ne peut pas contenir plus de 50 articles.",
                issues: [{ code: "MAX_ITEMS_EXCEEDED", message: "Le panier ne peut pas contenir plus de 50 articles." }],
                items: [],
                subtotal: 0,
                shippingFee: 0,
                isFreeShipping: false,
                total: 0,
            },
        };
    }

    const issues = [];
    if (Array.isArray(items) && items.length > validItems.length) {
        issues.push({
            code: "INVALID_ITEM_DETECTED",
            message: "Un ou plusieurs articles invalides ont été détectés et ignorés.",
        });
    }

    const hasDepositItem = validItems.some(it => it.id === "acompte-boite-naaya");
    const hasOtherItems = validItems.some(it => it.id !== "acompte-boite-naaya");
    const isDepositOnly = hasDepositItem && !hasOtherItems;

    if (hasDepositItem && hasOtherItems) {
        issues.push({
            code: "MIXED_DEPOSIT_CART",
            itemId: "acompte-boite-naaya",
            message: "La réservation avec acompte (30 €) ne peut pas être combinée avec d'autres articles. Veuillez finaliser votre réservation séparément.",
        });
    }

    const productDataMap = await resolveProducts({ items: validItems, db });
    const certifiedItems = [];
    let subtotal = 0;

    for (const item of validItems) {
        const productData = productDataMap.get(item.id);
        if (!productData) {
            issues.push({
                code: "PRODUCT_NOT_FOUND",
                itemId: item.id,
                message: `Le produit "${item.name || item.id}" n'existe pas dans le catalogue.`,
            });
            continue;
        }

        if (productData.status === "archived") {
            issues.push({
                code: "PRODUCT_NOT_AVAILABLE",
                itemId: item.id,
                message: `Le produit "${productData.name || item.id}" n'est plus disponible.`,
            });
            continue;
        }

        const realPrice = typeof productData.price === "number" ? productData.price : undefined;
        if (typeof realPrice !== "number" || realPrice <= 0) {
            issues.push({
                code: "INVALID_PRICE",
                itemId: item.id,
                message: `Le prix du produit "${productData.name || item.id}" est invalide dans la base de données.`,
            });
            continue;
        }

        // Harmonisation de la détection du stock (stock_quantity ?? stock)
        const availableStock = typeof productData.stock_quantity === "number"
            ? productData.stock_quantity
            : (typeof productData.stock === "number" ? productData.stock : undefined);

        const rawQuantity = Math.max(1, parseInt(item.quantity, 10) || 1);
        const quantity = item.id === "acompte-boite-naaya" ? 1 : rawQuantity;

        if (typeof availableStock === "number" && availableStock < quantity) {
            issues.push({
                code: "INSUFFICIENT_STOCK",
                itemId: item.id,
                availableStock,
                requestedQuantity: quantity,
                message: `Stock insuffisant pour "${productData.name || item.id}" (quantité restante : ${availableStock}).`,
            });
        }

        const itemSubtotal = Math.round(realPrice * quantity * 100) / 100;
        subtotal += itemSubtotal;

        certifiedItems.push({
            id: item.id,
            name: productData.name || "Produit naaya",
            price: realPrice,
            priceCents: Math.round(realPrice * 100),
            quantity,
            availableStock: typeof availableStock === "number" ? availableStock : null,
            image: productData.main_image || productData.image || null,
            customization: item.customization || null,
            totalPrice: itemSubtotal,
        });
    }

    subtotal = Math.round(subtotal * 100) / 100;

    const shippingInfo = calculateShippingFeeForCountry(shippingCountry, subtotal, isDepositOnly);
    const shippingFee = shippingInfo.fee;
    const isFreeShipping = shippingInfo.isFreeShipping;
    const total = Math.round((subtotal + shippingFee) * 100) / 100;

    const isValid = issues.length === 0;

    return {
        statusCode: 200,
        body: {
            success: true,
            valid: isValid,
            items: certifiedItems,
            subtotal,
            shippingFee,
            isFreeShipping,
            total,
            currency: "eur",
            hasDepositItem,
            isDepositOnly,
            shippingCountry: shippingInfo.countryCode,
            shippingLabel: shippingInfo.label,
            issues,
        },
    };
}

/**
 * Logique pure pour getProducts (R1).
 * Interroge Firestore collection "products", filtre les éléments non archivés,
 * et utilise le repli en mémoire si la collection est vide ou inaccessible.
 */
async function handleGetProductsLogic({ db = null }) {
    let products = [];

    if (db) {
        try {
            const snapshot = await db.collection("products").get();
            if (snapshot && !snapshot.empty) {
                snapshot.forEach(doc => {
                    const data = doc.data() || {};
                    // Exclure les brouillons ou produits archivés
                    if (data.status === "archived") return;

                    const price = typeof data.price === "number" ? data.price : parseFloat(data.price) || 0;
                    const stock = typeof data.stock_quantity === "number"
                        ? data.stock_quantity
                        : (typeof data.stock === "number" ? data.stock : 0);

                    products.push({
                        id: doc.id,
                        slug: data.slug || doc.id,
                        name: data.name || doc.id,
                        price,
                        description: data.description || "",
                        image: data.main_image || data.image || null,
                        stock,
                        status: data.status || "published",
                        category: data.category || "Boutique",
                    });
                });
            }
        } catch (err) {
            console.warn("[getProducts] Erreur Firestore, utilisation du repli certifié:", err.message);
        }
    }

    // Si aucun produit n'a été chargé depuis Firestore, repli certifié
    if (products.length === 0) {
        products = Object.values(CERTIFIED_SERVER_PRODUCTS).map(prod => ({
            id: prod.id,
            slug: prod.slug,
            name: prod.name,
            price: prod.price,
            description: prod.description,
            image: prod.main_image,
            stock: prod.stock_quantity ?? prod.stock ?? 0,
            status: prod.status || "published",
            category: prod.slug.includes("acompte") ? "Réservation / Précommande" : "Boutique",
        }));
    }

    return {
        statusCode: 200,
        body: {
            success: true,
            count: products.length,
            products,
        },
    };
}

module.exports = {
    CERTIFIED_SERVER_PRODUCTS,
    EU_COUNTRY_CODES,
    FREE_SHIPPING_THRESHOLD,
    calculateShippingFeeForCountry,
    resolveProducts,
    handleValidateCartLogic,
    handleGetProductsLogic,
};
