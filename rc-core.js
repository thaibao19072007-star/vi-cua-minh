"use strict";
/** Read-only release integrity diagnostics. Does not access financial data. */
var FP7RC;
(function (FP7RC) {
    FP7RC.version = '7.0-rc4-ui1';
    FP7RC.cacheName = 'vi-cua-minh-v7-744-sovereign-offline';
    function parseManifest(raw) {
        if (!raw || typeof raw !== 'object')
            throw Error('Invalid release manifest');
        const m = raw;
        if (m.version !== FP7RC.version || !Array.isArray(m.files) || m.files.length < 1 || m.files.length > 64)
            throw Error('Invalid release version or files');
        const seen = new Set();
        return m.files.map((value) => {
            if (!value || typeof value !== 'object')
                throw Error('Invalid release entry');
            const e = value;
            if (typeof e.path !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,100}\.(?:js|css|html|png|webmanifest)(?:\?v=744)?$/.test(e.path) || e.path.includes('..') || seen.has(e.path) || typeof e.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(e.sha256))
                throw Error('Invalid release entry');
            seen.add(e.path);
            return { path: e.path, sha256: e.sha256 };
        });
    }
    FP7RC.parseManifest = parseManifest;
    async function digest(bytes) {
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), x => x.toString(16).padStart(2, '0')).join('');
    }
    FP7RC.digest = digest;
    async function verify(raw, read) {
        const files = parseManifest(raw);
        const result = { total: files.length, good: 0, missing: [], mismatched: [] };
        for (const e of files) {
            const bytes = await read(e.path);
            if (!bytes)
                result.missing.push(e.path);
            else if (await digest(bytes) !== e.sha256)
                result.mismatched.push(e.path);
            else
                result.good++;
        }
        return result;
    }
    FP7RC.verify = verify;
    async function checkCache(storage, base) {
        if (!(await storage.keys()).includes(FP7RC.cacheName))
            throw Error('Release cache unavailable');
        const cache = await storage.open(FP7RC.cacheName);
        const url = (path) => new URL(path, base).href;
        const manifest = await cache.match(url('release.json?v=744'));
        if (!manifest)
            throw Error('Release manifest missing');
        return verify(await manifest.json(), async (path) => {
            const response = await cache.match(url(path));
            return response ? response.arrayBuffer() : undefined;
        });
    }
    FP7RC.checkCache = checkCache;
})(FP7RC || (FP7RC = {}));
/** A disposable encrypted storage drill; never opens the application's vault. */
(function (FP7RC) {
    function openSample(factory, name, create, markCreated) {
        return new Promise((resolve, reject) => {
            const req = factory.open(name, 1);
            let expired = false, created = false;
            const timer = setTimeout(() => { expired = true; reject(Error('Sample database timeout')); }, 8000);
            req.onupgradeneeded = e => {
                if (expired || !create || e.oldVersion !== 0) {
                    req.transaction?.abort();
                    return;
                }
                created = true;
                markCreated();
                req.result.createObjectStore('sample');
            };
            req.onerror = () => { clearTimeout(timer); reject(Error('Sample database open failed')); };
            req.onblocked = () => { clearTimeout(timer); expired = true; reject(Error('Sample database blocked')); };
            req.onsuccess = () => {
                clearTimeout(timer);
                const db = req.result;
                if (expired) {
                    db.close();
                    if (created)
                        factory.deleteDatabase(name);
                    return;
                }
                db.onversionchange = () => db.close();
                resolve(db);
            };
        });
    }
    function sampleTransaction(db, mode, operation, expectAbort = false) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction('sample', mode);
            let requested = false;
            const timer = setTimeout(() => { try {
                tx.abort();
            }
            catch { } reject(Error('Sample transaction timeout')); }, 8000);
            tx.oncomplete = () => { clearTimeout(timer); expectAbort ? reject(Error('Expected rollback')) : resolve(); };
            tx.onabort = () => { clearTimeout(timer); expectAbort && requested ? resolve() : reject(Error('Sample transaction aborted')); };
            tx.onerror = () => { clearTimeout(timer); reject(Error('Sample transaction failed')); };
            try {
                operation(tx.objectStore('sample'), tx, () => { requested = true; });
            }
            catch (e) {
                try {
                    tx.abort();
                }
                catch { }
                clearTimeout(timer);
                reject(e);
            }
        });
    }
    async function readSample(db) {
        let value;
        await sampleTransaction(db, 'readonly', store => { const r = store.get('payload'); r.onsuccess = () => { value = r.result; }; });
        return value;
    }
    function removeSample(factory, name) {
        return new Promise(resolve => { try {
            const r = factory.deleteDatabase(name);
            const timer = setTimeout(() => resolve(false), 8000);
            r.onsuccess = () => { clearTimeout(timer); resolve(true); };
            r.onerror = r.onblocked = () => { clearTimeout(timer); resolve(false); };
        }
        catch {
            resolve(false);
        } });
    }
    async function storageDrill(factory) {
        const result = { committed: false, reopened: false, rollback: false, decrypted: false, cleaned: false };
        const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
        const name = 'finance-pro-rc4-sample-' + id;
        let owned = false, db;
        try {
            const sample = new TextEncoder().encode('Finance Pro synthetic storage check ' + id);
            const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
            const iv = crypto.getRandomValues(new Uint8Array(12));
            const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, sample);
            // Keep only ciphertext in the temporary database. The ephemeral key stays in memory.
            const payload = { iv: Array.from(iv), ct: Array.from(new Uint8Array(ciphertext)) };
            db = await openSample(factory, name, true, () => { owned = true; });
            if (!owned)
                throw Error('Sample name already exists');
            await sampleTransaction(db, 'readwrite', store => { store.put(payload, 'payload'); });
            result.committed = true;
            db.close();
            db = undefined;
            db = await openSample(factory, name, false, () => { });
            const before = await readSample(db);
            result.reopened = JSON.stringify(before) === JSON.stringify(payload);
            if (!result.reopened)
                throw Error('Sample readback mismatch');
            await sampleTransaction(db, 'readwrite', (store, tx, markAbort) => { const req = store.put({ test: 'must not persist' }, 'payload'); req.onsuccess = () => { markAbort(); tx.abort(); }; }, true);
            const after = await readSample(db);
            result.rollback = JSON.stringify(after) === JSON.stringify(payload);
            if (!result.rollback)
                throw Error('Sample rollback mismatch');
            const stored = after;
            const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Uint8Array.from(stored.iv) }, key, Uint8Array.from(stored.ct));
            result.decrypted = new Uint8Array(plaintext).every((b, i) => b === sample[i]) && plaintext.byteLength === sample.byteLength;
        }
        catch { /* Report only flags; never expose keys, content or raw error. */ }
        finally {
            db?.close();
            if (owned)
                result.cleaned = await removeSample(factory, name);
        }
        return result;
    }
    FP7RC.storageDrill = storageDrill;
})(FP7RC || (FP7RC = {}));
