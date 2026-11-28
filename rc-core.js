"use strict";
/** Read-only release integrity diagnostics. Does not access financial data. */
var FP7RC;
(function (FP7RC) {
    FP7RC.version = '7.0-rc1';
    FP7RC.cacheName = 'vi-cua-minh-v7-740-sovereign-offline';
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
            if (typeof e.path !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,100}\.(?:js|css|html|png|webmanifest)(?:\?v=740)?$/.test(e.path) || e.path.includes('..') || seen.has(e.path) || typeof e.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(e.sha256))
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
        const manifest = await cache.match(url('release.json?v=740'));
        if (!manifest)
            throw Error('Release manifest missing');
        return verify(await manifest.json(), async (path) => {
            const response = await cache.match(url(path));
            return response ? response.arrayBuffer() : undefined;
        });
    }
    FP7RC.checkCache = checkCache;
})(FP7RC || (FP7RC = {}));
