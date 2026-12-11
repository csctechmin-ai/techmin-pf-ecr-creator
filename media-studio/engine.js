/*
 * TECHMIN MEDIA STUDIO — FFmpeg WebAssembly engine wrapper.
 *
 * - The @ffmpeg/ffmpeg and @ffmpeg/util wrappers are self-hosted in ./vendor/ because
 *   browsers only start Worker scripts from the page's own origin.
 * - The 32 MB core is downloaded from the configured sources, its SHA-256 is verified
 *   with Web Crypto, and only then handed to the worker as a blob: URL.
 * - Input files are mounted read-only with WORKERFS when the core supports it, so the
 *   source is not copied into WebAssembly memory; otherwise they are copied in.
 * Media never leaves the browser: the only network requests are for engine assets.
 */
(() => {
  "use strict";
  const cfg = window.TECHMIN_MEDIA_CONFIG || {};
  const LOG_LIMIT = 400;
  let ff = null, loading = null, caps = null, source = null, generation = 0, mountSupported = null;
  const ring = [];
  const listeners = { log: new Set(), progress: new Set(), state: new Set() };
  const emit = (type, v) => listeners[type].forEach(fn => { try { fn(v); } catch { /* listener errors must not break the engine */ } });
  const pushLog = line => { ring.push(line); if (ring.length > LOG_LIMIT) ring.splice(0, ring.length - LOG_LIMIT); emit("log", line); };

  class EngineError extends Error {
    constructor(message, kind, cause) { super(message); this.name = "EngineError"; this.kind = kind; this.cause = cause; }
  }

  const toHex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, "0")).join("");

  async function fetchVerified(url, mime, expected, onProgress) {
    let resp;
    try { resp = await fetch(url, { credentials: "omit", cache: "default" }); }
    catch (e) { throw new EngineError(`Network error while downloading ${url}`, "network", e); }
    if (!resp.ok) throw new EngineError(`HTTP ${resp.status} for ${url}`, resp.status === 404 ? "missing" : "network");
    const total = Number(resp.headers.get("content-length")) || 0;
    let buf;
    if (resp.body && resp.body.getReader && onProgress) {
      const reader = resp.body.getReader(), chunks = []; let got = 0;
      for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress(got, total); }
      buf = new Uint8Array(got); let o = 0; for (const c of chunks) { buf.set(c, o); o += c.length; }
    } else buf = new Uint8Array(await resp.arrayBuffer());
    if (expected) {
      if (!(window.crypto && crypto.subtle)) throw new EngineError("The media engine can only be verified on a secure (HTTPS) page.", "insecure");
      const digest = toHex(await crypto.subtle.digest("SHA-256", buf));
      if (digest !== expected) throw new EngineError(`Integrity check failed for ${url} (unexpected SHA-256).`, "integrity");
    }
    return URL.createObjectURL(new Blob([buf], { type: mime }));
  }

  function withTimeout(promise, ms, onTimeout) {
    let t;
    return Promise.race([promise, new Promise((_, rej) => { t = setTimeout(() => { onTimeout && onTimeout(); rej(new EngineError("The media engine took too long to start.", "timeout")); }, ms); })]).finally(() => clearTimeout(t));
  }

  async function detectCapabilities(f) {
    const lines = []; const h = ({ message }) => lines.push(message);
    f.on("log", h);
    try { await f.exec(["-hide_banner", "-encoders"]); } finally { f.off("log", h); }
    const encoders = lines.map(l => (l.match(/^\s[VAS.][F.][S.][X.][B.][D.]\s(\S+)/) || [])[1]).filter(Boolean);
    let workerfs = false;
    try { await f.createDir("/__probe_mnt"); await f.mount("WORKERFS", { blobs: [{ name: "p.bin", data: new Blob([new Uint8Array(4)]) }] }, "/__probe_mnt"); await f.unmount("/__probe_mnt"); workerfs = true; } catch { workerfs = false; }
    try { await f.deleteDir("/__probe_mnt"); } catch { /* ignore */ }
    return { encoders, workerfs };
  }

  async function load({ onProgress } = {}) {
    if (ff) return ff;
    if (loading) return loading;
    const myGen = ++generation;
    loading = (async () => {
      emit("state", { state: "loading", text: "Loading browser media engine…" });
      let FFmpeg;
      try { ({ FFmpeg } = await import("./vendor/ffmpeg/index.js")); }
      catch (e) { throw new EngineError("The media engine wrapper could not be loaded from this site.", "network", e); }
      const sources = (cfg.coreSources || []).filter(s => s && s.url);
      const sha = cfg.coreSha256 || {};
      const errors = [];
      for (const src of sources) {
        let coreURL, wasmURL;
        try {
          const base = String(src.url).replace(/\/$/, "");
          coreURL = await fetchVerified(`${base}/ffmpeg-core.js`, "text/javascript", sha.js);
          wasmURL = await fetchVerified(`${base}/ffmpeg-core.wasm`, "application/wasm", sha.wasm, (got, total) => onProgress && onProgress(got, total, src.label));
          const f = new FFmpeg();
          f.on("log", ({ message }) => pushLog(message));
          f.on("progress", ({ progress }) => emit("progress", progress));
          await withTimeout(f.load({ coreURL, wasmURL }), cfg.engineLoadTimeoutMs || 180000, () => { try { f.terminate(); } catch { /* ignore */ } });
          if (myGen !== generation) { try { f.terminate(); } catch { /* ignore */ } throw new EngineError("Engine load was cancelled.", "cancelled"); }
          caps = await detectCapabilities(f);
          mountSupported = caps.workerfs;
          source = src.label;
          ff = f;
          emit("state", { state: "ready", text: "Browser media engine ready" });
          pushLog(`[studio] engine loaded from ${src.label}; ${caps.encoders.length} encoders; WORKERFS ${caps.workerfs ? "available" : "unavailable"}`);
          return f;
        } catch (e) {
          if (e && e.kind === "cancelled") throw e;
          errors.push(`${src.label}: ${e && e.message ? e.message : e}`);
          pushLog(`[studio] engine source failed — ${src.label}: ${e && e.message}`);
          if (e && e.kind === "insecure") break;
        } finally {
          if (coreURL) URL.revokeObjectURL(coreURL);
          if (wasmURL) URL.revokeObjectURL(wasmURL);
        }
      }
      const kind = errors.some(x => /Integrity/.test(x)) ? "integrity" : errors.some(x => /secure/.test(x)) ? "insecure" : errors.some(x => /too long/.test(x)) ? "timeout" : "network";
      throw new EngineError(`The media engine could not be loaded. ${errors.join(" · ")}`, kind);
    })();
    try { return await loading; }
    catch (e) { emit("state", { state: "failed", text: "Browser engine unavailable" }); throw e; }
    finally { loading = null; }
  }

  /* Terminate the worker: cancels the running command and releases all WebAssembly memory. */
  function reset(reason = "reset") {
    generation++;
    if (ff) { try { ff.terminate(); } catch { /* ignore */ } }
    ff = null; loading = null;
    pushLog(`[studio] engine ${reason}; it will reload when next needed`);
    emit("state", { state: "idle", text: "Engine released · reloads when next used" });
  }

  async function exec(args) {
    const f = await load();
    const lines = []; const h = ({ message }) => lines.push(message);
    f.on("log", h);
    pushLog(`[studio] ffmpeg ${args.join(" ")}`);
    try {
      const code = await f.exec(args);
      return { code, log: lines.join("\n") };
    } catch (e) {
      throw new EngineError(String(e && e.message || e), /terminate/i.test(String(e && e.message)) ? "cancelled" : classifyCrash(String(e && e.message || e)), e);
    } finally { f.off("log", h); }
  }
  function classifyCrash(msg) { return /memory|OOM|allocation|Aborted/i.test(msg) ? "memory" : "crash"; }

  /* Make a File available to FFmpeg. Returns { path, release() }. */
  let mountCounter = 0;
  async function provideInput(file, safeName) {
    const f = await load();
    if (mountSupported) {
      const dir = `/m${++mountCounter}`;
      try {
        await f.createDir(dir);
        await f.mount("WORKERFS", { blobs: [{ name: safeName, data: file }] }, dir);
        return { path: `${dir}/${safeName}`, release: async () => { try { await f.unmount(dir); } catch { /* ignore */ } try { await f.deleteDir(dir); } catch { /* ignore */ } } };
      } catch (e) { pushLog(`[studio] WORKERFS mount failed, copying instead: ${e && e.message}`); try { await f.deleteDir(dir); } catch { /* ignore */ } }
    }
    await f.writeFile(safeName, new Uint8Array(await file.arrayBuffer()));
    return { path: safeName, release: async () => { try { await f.deleteFile(safeName); } catch { /* ignore */ } } };
  }
  async function readOutput(name) { const f = await load(); return f.readFile(name); }
  async function removeFile(name) { if (!ff) return; try { await ff.deleteFile(name); } catch { /* ignore */ } }
  async function writeBytes(name, bytes) { const f = await load(); await f.writeFile(name, bytes); }

  async function probe(path) {
    const { log } = await exec(["-hide_banner", "-i", path]);
    return window.TechminMediaCommands.parseProbeLog(log);
  }

  window.TechminEngine = Object.freeze({
    load, reset, exec, probe, provideInput, readOutput, removeFile, writeBytes, EngineError,
    on: (type, fn) => listeners[type] && listeners[type].add(fn),
    off: (type, fn) => listeners[type] && listeners[type].delete(fn),
    get loaded() { return !!ff; },
    get capabilities() { return caps; },
    get source() { return source; },
    logTail: (n = 40) => ring.slice(-n)
  });
})();
