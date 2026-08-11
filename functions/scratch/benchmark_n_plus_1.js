const admin = require("firebase-admin");

// Use an in-memory or fast local mockup for the benchmark instead of connecting to a remote emulator which might not be running or timeout.
// We'll mock the `db.collection().doc().get()` and `getAll` methods.

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockDb = {
    async get(id) {
        await sleep(10); // simulate network latency
        if (id.startsWith("slug_")) return null;
        return { exists: true, data: () => ({ name: `Product ${id}`, price: 10, slug: `slug_${id}` }) };
    },
    async query(slug) {
        await sleep(10);
        if (slug.startsWith("slug_")) {
             return { empty: false, docs: [{ data: () => ({ name: `Product ${slug}`, price: 10, slug: slug }) }] };
        }
        return { empty: true, docs: [] };
    },
    async getAll(refs) {
        await sleep(20); // bit longer for batched
        return refs.map(ref => {
            if (ref.id.startsWith("slug_")) return { exists: false, data: () => null };
            return { exists: true, data: () => ({ name: `Product ${ref.id}`, price: 10, slug: `slug_${ref.id}` }) };
        });
    },
    async queryIn(slugs) {
        await sleep(20);
        return slugs.map(slug => {
            return { data: () => ({ name: `Product ${slug}`, price: 10, slug: slug }) };
        });
    }
};


async function run() {
    const items = [];
    for (let i = 0; i < 20; i++) {
        // mixed doc ID and slugs
        items.push({ id: i % 2 === 0 ? `prod_${i}` : `slug_${i}`, quantity: 1 });
    }

    // N+1 method
    const startN1 = Date.now();
    for (const item of items) {
        let productData = null;
        const productDoc = await mockDb.get(item.id);
        if (productDoc && productDoc.exists) {
            productData = productDoc.data();
        } else {
            const productsQuery = await mockDb.query(item.id);
            if (!productsQuery.empty) {
                productData = productsQuery.docs[0].data();
            }
        }
    }
    const endN1 = Date.now();
    console.log(`N+1 time: ${endN1 - startN1} ms`);

    // Optimized method
    const startOpt = Date.now();
    const docRefs = items.map(item => ({ id: item.id })); // simplified ref
    const docSnapshots = await mockDb.getAll(docRefs);

    const missingSlugs = [];
    const productDataMap = new Map();

    docSnapshots.forEach((snap, i) => {
        if (snap.exists) {
            productDataMap.set(items[i].id, snap.data());
        } else {
            missingSlugs.push(items[i].id);
        }
    });

    if (missingSlugs.length > 0) {
        const chunks = [];
        for (let i = 0; i < missingSlugs.length; i += 30) {
            chunks.push(missingSlugs.slice(i, i + 30));
        }

        await Promise.all(chunks.map(async chunk => {
            const slugQueryDocs = await mockDb.queryIn(chunk);
            slugQueryDocs.forEach(doc => {
                productDataMap.set(doc.data().slug, doc.data());
            });
        }));
    }

    // access data
    for (const item of items) {
        const data = productDataMap.get(item.id);
    }

    const endOpt = Date.now();
    console.log(`Optimized time: ${endOpt - startOpt} ms`);
}

run().catch(console.error);
