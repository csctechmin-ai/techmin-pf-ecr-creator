const DB = 'techmin-bank-recon';
const DB_VERSION = 3;
const STORE = 'workspace';
const HISTORY = 'history';
const FALLBACK_KEY = 'techmin-bank-recon-fallback';
const HISTORY_INTERVAL_MS = 5 * 60 * 1000;
const HISTORY_LIMIT = 10;
let writeQueue = Promise.resolve();
// v2.0.0: demo data lives in its own database for the current browser tab only, so it can never mix with real workspace data.
const DEMO_FLAG = 'techmin-bank-recon-demo';
export function isDemoMode() { try { return globalThis.sessionStorage?.getItem(DEMO_FLAG) === '1'; } catch (e) { return false; } }
export function setDemoMode(on) { try { if (on) sessionStorage.setItem(DEMO_FLAG, '1'); else sessionStorage.removeItem(DEMO_FLAG); } catch (e) { /* no-op */ } }
const dbName = () => isDemoMode() ? DB + '-demo' : DB;
const fallbackKey = () => isDemoMode() ? FALLBACK_KEY + '-demo' : FALLBACK_KEY;
// v2.0.0: save hooks drive the visible save status, the signed-in actor on audit entries and the chosen-folder copy.
const hooks = { before: [], after: [] };
export function onSave(kind, fn) { if (hooks[kind] && typeof fn === 'function') hooks[kind].push(fn); }
let pendingSaves = 0;
export const savesPending = () => pendingSaves;

export function saveState(state) {
  for (const fn of hooks.before) { try { fn(state); } catch (e) { /* a hook must never block saving */ } }
  pendingSaves++;
  // Do not persist uploaded File objects; only their parsed rows are retained.
  let snapshot;
  try { snapshot = typeof structuredClone === 'function' ? structuredClone(state) : { ...state }; }
  catch (e) { snapshot = { ...state }; }
  snapshot.bankFileObj = null; snapshot.ledgerFileObj = null;
  // Serialise writes so a slower prior autosave cannot overwrite a newer workspace state.
  const task = writeQueue.then(() => saveStateNow(snapshot)).then(ok => {
    pendingSaves = Math.max(0, pendingSaves - 1);
    for (const fn of hooks.after) { try { fn(ok, snapshot); } catch (e) { /* no-op */ } }
    return ok;
  });
  writeQueue = task.catch(() => false);
  return task;
}
async function saveStateNow(state) {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE, HISTORY], 'readwrite');
      tx.objectStore(STORE).put(state, 'current');
      const stamp = Date.now();
      const historyStore = tx.objectStore(HISTORY);
      const keysReq = historyStore.getAllKeys();
      keysReq.onsuccess = () => {
        const keys = keysReq.result.sort((a, b) => Number(b) - Number(a));
        const latest = keys.length ? Number(keys[0]) : 0;
        // Avoid writing a full financial-workspace snapshot on every UI autosave.
        if (!latest || stamp - latest >= HISTORY_INTERVAL_MS) {
          historyStore.put({ savedAt: new Date(stamp).toISOString(), state }, String(stamp));
          keys.slice(HISTORY_LIMIT - 1).forEach(k => historyStore.delete(k));
        }
      };
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed.'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB write was aborted.'));
    });
    db.close();
    return true;
  } catch (idbError) {
    try {
      localStorage.setItem(fallbackKey(), JSON.stringify(state));
      return true;
    } catch (storageError) {
      return false;
    }
  }
}

export async function loadState() {
  try {
    const db = await openDB();
    const value = await new Promise((resolve, reject) => {
      const req = db.transaction(STORE).objectStore(STORE).get('current');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (value) return value;
  } catch (e) { /* try the constrained localStorage fallback */ }
  try { return JSON.parse(localStorage.getItem(fallbackKey()) || 'null'); }
  catch (e) { return null; }
}

export async function listHistory() {
  try {
    const db = await openDB();
    const items = await new Promise((resolve, reject) => {
      const req = db.transaction(HISTORY).objectStore(HISTORY).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return items.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  } catch (e) { return []; }
}

export async function restoreHistory(savedAt) {
  const db = await openDB();
  const value = await new Promise((resolve, reject) => {
    const req = db.transaction(HISTORY).objectStore(HISTORY).get(String(new Date(savedAt).getTime()));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  db.close();
  if (!value?.state) throw new Error('Backup version not found.');
  const ok = await saveState(value.state);
  if (!ok) throw new Error('Unable to restore because browser storage is unavailable or full.');
  return value.state;
}

export async function clearState() {
  await writeQueue.catch(() => false);
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE, HISTORY], 'readwrite');
      tx.objectStore(STORE).clear();
      tx.objectStore(HISTORY).clear();
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  } catch (e) { /* still clear fallback */ }
  try { localStorage.removeItem(fallbackKey()); } catch (e) { /* no-op */ }
}

function openDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) return reject(new Error('IndexedDB is unavailable.'));
    const req = indexedDB.open(dbName(), DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      if (!db.objectStoreNames.contains(HISTORY)) db.createObjectStore(HISTORY);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Unable to open IndexedDB.'));
    req.onblocked = () => reject(new Error('Database upgrade is blocked by another open application tab.'));
  });
}
