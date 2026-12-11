/*
 * TECHMIN MEDIA STUDIO 1.0.4 — application controller.
 * Depends on: studio-config.js, media-validation.js, media-commands.js, engine.js, console-adapter.js
 * Media stays in this tab: files are read locally and processed by FFmpeg WebAssembly.
 */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const V = window.TechminMediaValidation, M = window.TechminMediaCommands, Engine = window.TechminEngine;
  const CFG = window.TECHMIN_MEDIA_CONFIG || {};
  const LIM = Object.assign({ maxFileMB: 150, maxBatchMB: 250, maxFiles: 20, maxOutputMB: 500, largeFileWarnMB: 75, maxImageMB: 40, maxWatermarkMB: 10 }, CFG.limits || {});
  const MB = 1024 * 1024;
  const fmtMB = b => (b / MB).toFixed(b < 10 * MB ? 2 : 1) + " MB";
  const escapeHtml = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let toastTimer = null;
  const toast = message => { const n = $("toast"); n.textContent = message; n.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => n.classList.remove("show"), 3800); };

  /* ---------- Local records (file names and task results only; never media or coordinates) ---------- */
  const HISTORY_KEY = "techmin_media_history_v2", AUDIT_KEY = "techmin_media_audit_v2", KEEP_KEY = "techmin_media_keep_history";
  const readStore = k => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch { return []; } };
  const writeStore = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v.slice(0, 100))); } catch { /* storage full or blocked */ } };
  const keepHistory = () => $("keepHistory").checked;
  const audit = (action, detail = "") => { if (!keepHistory()) return; const rows = readStore(AUDIT_KEY); rows.unshift({ time: new Date().toISOString(), action, detail: String(detail).slice(0, 300) }); writeStore(AUDIT_KEY, rows); renderRecords(); };
  const recordHistory = e => { if (!keepHistory()) return; const rows = readStore(HISTORY_KEY); rows.unshift({ ...e, time: new Date().toISOString() }); writeStore(HISTORY_KEY, rows); renderRecords(); };
  function renderRecords() {
    const h = readStore(HISTORY_KEY), a = readStore(AUDIT_KEY);
    $("historyList").innerHTML = h.length ? h.map(x => `<div class="record-row"><b>${escapeHtml(x.filename)}</b><span>${escapeHtml(x.operation)} · ${escapeHtml(x.status)}</span><small>${escapeHtml(new Date(x.time).toLocaleString())}</small></div>`).join("") : "<p>No processing history yet.</p>";
    $("auditList").innerHTML = a.length ? a.map(x => `<div class="record-row"><b>${escapeHtml(x.action)}</b><span>${escapeHtml(x.detail || "")}</span><small>${escapeHtml(new Date(x.time).toLocaleString())}</small></div>`).join("") : "<p>No activity recorded yet.</p>";
  }
  function saveBlob(blob, name) { const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = name; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); }
  function exportRecords(key, name) { saveBlob(new Blob([JSON.stringify(readStore(key), null, 2)], { type: "application/json" }), name); }
  $("exportHistory").addEventListener("click", () => exportRecords(HISTORY_KEY, "techmin-media-history.json"));
  $("exportAudit").addEventListener("click", () => exportRecords(AUDIT_KEY, "techmin-media-audit.json"));
  $("clearHistory").addEventListener("click", () => { localStorage.removeItem(HISTORY_KEY); renderRecords(); audit("Processing history cleared"); });
  $("clearAudit").addEventListener("click", () => { localStorage.removeItem(AUDIT_KEY); renderRecords(); });
  try { $("keepHistory").checked = localStorage.getItem(KEEP_KEY) !== "no"; } catch { /* ignore */ }
  $("keepHistory").addEventListener("change", () => { try { localStorage.setItem(KEEP_KEY, $("keepHistory").checked ? "yes" : "no"); } catch { /* ignore */ } if (!$("keepHistory").checked) { localStorage.removeItem(HISTORY_KEY); localStorage.removeItem(AUDIT_KEY); renderRecords(); toast("Local history turned off and cleared."); } });
  renderRecords();
  $("year").textContent = new Date().getFullYear();

  /* ---------- Navigation ---------- */
  const nav = document.querySelector(".nav-links");
  $("menuButton").addEventListener("click", () => { const open = nav.classList.toggle("mobile-open"); $("menuButton").setAttribute("aria-expanded", String(open)); $("menuButton").setAttribute("aria-label", open ? "Close menu" : "Open menu"); });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("mobile-open"); $("menuButton").setAttribute("aria-expanded", "false"); }));
  const panel = $("converterPanel");
  const openPanel = () => { panel.hidden = false; panel.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  $("convertButton").addEventListener("click", () => { $("operation").value = "convert"; updateOperationUI(); openPanel(); });
  $("closeConverter").addEventListener("click", () => { panel.hidden = true; });
  document.querySelectorAll("[data-operation]").forEach(b => b.addEventListener("click", () => { $("operation").value = b.dataset.operation; updateOperationUI(); openPanel(); }));

  /* ---------- Task-dependent UI ---------- */
  const OP_HELP = {
    convert: "Change the file type. Choose an audio format to turn a video into a sound file.",
    extract_audio: "Saves just the sound from a video as an audio file.",
    convert_image: "Converts JPEG, PNG, WebP, GIF or BMP images to JPEG, PNG or WebP, optionally making them smaller.",
    compress_video: "Makes a video smaller, or resizes it for a platform. Lower resolution or bitrate gives a smaller file.",
    trim: "Keeps only part of the file: set where to start and how long the clip should be.",
    rotate_video: "Turns the picture 90° or 180°, and/or mirrors it.",
    crop_video: "Cuts away the edges and keeps the centre of the picture.",
    mute_video: "Removes all sound from a video.",
    speed_change: "Speeds the video and its sound up or slows them down.",
    merge_video: "Joins two or more videos into one, in the order shown in the file list.",
    watermark_video: "Places your logo or image on top of the video. Use the preview to check the position.",
    replace_audio: "Keeps the video's picture and swaps in a different audio file.",
    thumbnail: "Saves still pictures from the video at the times you choose.",
    contact_sheet: "Creates one picture with a grid of frames from across the video.",
    gif: "Turns a short part of a video (up to 30 s) into an animated GIF.",
    remove_silence: "Cuts silent gaps out of an audio recording. Check the result: quiet speech can be removed too."
  };
  const FORMAT_LABEL = { mp4: "MP4 video (H.264)", webm: "WebM video (VP8)", mp3: "MP3 audio", wav: "WAV audio (uncompressed)", m4a: "M4A audio (AAC)", flac: "FLAC audio (lossless)", ogg: "OGG audio (Vorbis)", jpg: "JPEG image", png: "PNG image", webp: "WebP image", gif: "Animated GIF" };
  function setFormats(op, preferred) {
    const sel = $("outputFormat"), current = preferred || sel.value, list = V.formatsFor(op);
    sel.innerHTML = list.map(f => `<option value="${f}">${escapeHtml(FORMAT_LABEL[f] || f.toUpperCase())}</option>`).join("");
    sel.value = list.includes(current) ? current : list[0];
    sel.disabled = list.length < 2;
  }
  function updateOperationUI() {
    const op = $("operation").value;
    setFormats(op);
    document.querySelectorAll("[data-show]").forEach(el => { el.hidden = !el.dataset.show.split(/\s+/).includes(op); });
    $("opHelp").textContent = OP_HELP[op] || "";
    $("panelTitle").textContent = (V.OPERATIONS[op] || {}).label || "Process media";
    const images = op === "convert_image";
    $("fileInput").accept = images ? "image/jpeg,image/png,image/webp,image/gif,image/bmp" : op === "remove_silence" ? "audio/*,.m4a,.flac,.ogg,.opus" : "audio/*,video/*,image/jpeg,image/png,image/webp,image/gif,image/bmp,.mkv,.mov,.flac,.ogg,.opus,.m4a";
    $("dropTitle").textContent = images ? "Choose image files" : op === "merge_video" ? "Choose two or more videos" : "Choose media files";
    $("dropHint").textContent = images ? `Files stay in this browser tab · up to ${LIM.maxFiles} images, ${LIM.maxImageMB} MB each` : `Files stay in this browser tab · up to ${LIM.maxFiles} files, ${LIM.maxFileMB} MB each, ${LIM.maxBatchMB} MB per batch`;
    syncQualityMode(); renderBatch(); updateEstimate();
  }
  $("operation").addEventListener("change", () => { $("mediaPreset").value = "custom"; updateOperationUI(); });
  function syncQualityMode() {
    const byBitrate = Number($("videoBitrate").value) > 0;
    $("videoQuality").disabled = byBitrate;
    $("videoQuality").title = byBitrate ? "Video bitrate is controlling output size; the quality setting is ignored." : "Quality-based encoding is active.";
  }
  $("videoBitrate").addEventListener("change", syncQualityMode);

  const PRESETS = { youtube: { op: "compress_video", fmt: "mp4", res: "1080", vb: "5000", fps: "0", ratio: "16:9", vq: "23", aq: "192" }, shorts: { op: "compress_video", fmt: "mp4", res: "1080", vb: "5000", fps: "30", ratio: "9:16", vq: "23", aq: "192" }, whatsapp: { op: "compress_video", fmt: "mp4", res: "720", vb: "1000", fps: "30", ratio: "keep", vq: "28", aq: "128" }, social: { op: "compress_video", fmt: "mp4", res: "1080", vb: "2500", fps: "30", ratio: "keep", vq: "25", aq: "128" }, mobile: { op: "compress_video", fmt: "mp4", res: "720", vb: "1500", fps: "30", ratio: "keep", vq: "28", aq: "128" }, web: { op: "compress_video", fmt: "webm", res: "720", vb: "1000", fps: "30", ratio: "keep", vq: "28", aq: "128" }, podcast: { op: "convert", fmt: "mp3", aq: "128" }, voice: { op: "convert", fmt: "mp3", aq: "96" } };
  function applyPreset() {
    const key = $("mediaPreset").value, p = PRESETS[key]; if (!p) return;
    $("operation").value = p.op; updateOperationUI(); setFormats(p.op, p.fmt);
    $("audioQuality").value = p.aq || "192";
    if (p.res) $("videoResolution").value = p.res; if (p.vb) $("videoBitrate").value = p.vb; if (p.fps) $("frameRate").value = p.fps; if (p.ratio) $("aspectRatio").value = p.ratio;
    if (p.vq) $("videoQuality").value = ["18", "23", "28", "32"].includes(p.vq) ? p.vq : "28";
    $("mediaPreset").value = key; syncQualityMode(); updateEstimate(); audit("Media preset selected", key);
  }
  $("mediaPreset").addEventListener("change", applyPreset);

  /* ---------- File intake ---------- */
  let selectedFiles = [], running = false, cancelRequested = false, paused = false, previewUrl = null, completedOutputs = [];
  const metaCache = new WeakMap(); // File -> probe result (duration etc.)
  const input = $("fileInput"), drop = $("dropzone");
  function showWarnings(list) { const w = $("fileWarnings"); w.hidden = !list.length; w.innerHTML = list.map(x => `<p>${escapeHtml(x)}</p>`).join(""); }
  function addFiles(fileList) {
    if (running) { toast("Wait for the current job to finish or cancel it before changing files."); return; }
    const incoming = Array.from(fileList || []); let added = 0; const warn = [];
    const lowMemory = navigator.deviceMemory && navigator.deviceMemory <= 4;
    for (const f of incoming) {
      const k = V.kind(f);
      if (k === "unknown") { warn.push(`${f.name}: this file type is not supported. Choose an audio, video or image file.`); continue; }
      if (f.size <= 0) { warn.push(`${f.name}: the file is empty.`); continue; }
      const cap = (k === "image" ? LIM.maxImageMB : LIM.maxFileMB) * MB;
      if (f.size > cap) { warn.push(`${f.name}: ${fmtMB(f.size)} is over the ${cap / MB} MB limit for one file. Trim or compress it with a desktop tool first, or split it.`); continue; }
      if (selectedFiles.some(x => x.name === f.name && x.size === f.size && x.lastModified === f.lastModified)) continue;
      if (selectedFiles.length >= LIM.maxFiles) { warn.push(`Only ${LIM.maxFiles} files can be processed in one batch.`); break; }
      const total = selectedFiles.reduce((n, x) => n + x.size, 0) + f.size;
      if (total > LIM.maxBatchMB * MB) { warn.push(`${f.name}: adding it would exceed the ${LIM.maxBatchMB} MB batch limit. Process it in a separate batch.`); continue; }
      if (f.size > LIM.largeFileWarnMB * MB || (lowMemory && f.size > 40 * MB)) warn.push(`${f.name} is large (${fmtMB(f.size)}). Processing may be slow${lowMemory ? " on this device" : ""}; close other tabs if the browser struggles.`);
      selectedFiles.push(f); added++;
    }
    if (added) autoAdjustFormat(warn);
    showWarnings(warn); renderBatch(); updatePreview(); updateEstimate();
    if (added) audit("Media selected", `${added} added; ${selectedFiles.length} total`);
  }
  /* Audio-only selections cannot become MP4/WebM: switch to MP3 and say so (avoids a guaranteed failure). */
  function autoAdjustFormat(notes) {
    const fmt = $("outputFormat").value;
    if (selectedFiles.length && selectedFiles.every(f => V.kind(f) === "audio") && V.VIDEO_OUT.includes(fmt) && V.formatsFor($("operation").value).includes("mp3")) {
      $("outputFormat").value = "mp3"; notes.push("Your files are audio only, so the output format was changed to MP3. You can choose WAV, M4A, FLAC or OGG instead.");
    }
  }
  function renderBatch() {
    const n = selectedFiles.length, total = selectedFiles.reduce((s, f) => s + f.size, 0);
    $("selectedFile").hidden = !n; $("selectedFile").textContent = n ? `${n} file(s) · ${fmtMB(total)}` : "";
    const list = $("batchList"); list.hidden = !n;
    const reorder = $("operation").value === "merge_video" && n > 1;
    list.innerHTML = selectedFiles.map((f, i) => `<div class="batch-row"><span>${i + 1}. ${escapeHtml(f.name)}</span><small>${escapeHtml(V.kind(f))} · ${fmtMB(f.size)}</small>${reorder ? `<button type="button" data-move="${i}" data-dir="-1" aria-label="Move ${escapeHtml(f.name)} up" ${i === 0 ? "disabled" : ""}>↑</button><button type="button" data-move="${i}" data-dir="1" aria-label="Move ${escapeHtml(f.name)} down" ${i === n - 1 ? "disabled" : ""}>↓</button>` : ""}<button type="button" data-remove="${i}" aria-label="Remove ${escapeHtml(f.name)}" ${running ? "disabled" : ""}>×</button></div>`).join("");
    list.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => { if (running) return; selectedFiles.splice(+b.dataset.remove, 1); renderBatch(); updatePreview(); updateEstimate(); }));
    list.querySelectorAll("[data-move]").forEach(b => b.addEventListener("click", () => { if (running) return; const i = +b.dataset.move, j = i + Number(b.dataset.dir); [selectedFiles[i], selectedFiles[j]] = [selectedFiles[j], selectedFiles[i]]; renderBatch(); updatePreview(); }));
    $("inspectFile").hidden = n !== 1 || V.kind(selectedFiles[0]) === "image";
    $("metadataPanel").hidden = true;
    validate();
  }
  function clearPreview() {
    if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    ["videoPreview", "audioPreview"].forEach(id => { const el = $(id); el.removeAttribute("src"); el.load(); }); $("imagePreview").src = "data:,";
  }
  async function updatePreview() {
    const wrap = $("previewPanel");
    clearPreview();
    wrap.hidden = !selectedFiles.length;
    if (wrap.hidden) return;
    const f = selectedFiles[0], k = V.kind(f);
    previewUrl = URL.createObjectURL(f);
    $("videoPreview").hidden = k !== "video"; $("audioPreview").hidden = k !== "audio"; $("imagePreview").hidden = k !== "image";
    $("thumbnailCanvas").hidden = k !== "video"; $("waveformCanvas").hidden = k !== "audio";
    if (k === "image") { $("imagePreview").src = previewUrl; return; }
    if (k === "video") {
      const v = $("videoPreview"); v.src = previewUrl;
      v.onloadeddata = () => { if (v.duration > 0.2) v.currentTime = Math.min(1, v.duration / 2); };
      v.onseeked = () => { v.onseeked = null; const c = $("thumbnailCanvas"), ctx = c.getContext("2d"); if (!v.videoWidth) return; const s = Math.min(c.width / v.videoWidth, c.height / v.videoHeight), w = v.videoWidth * s, h = v.videoHeight * s; ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(v, (c.width - w) / 2, (c.height - h) / 2, w, h); };
      v.onerror = () => { $("thumbnailCanvas").hidden = true; $("engineLog").textContent = "This browser cannot preview this video format, but the studio may still be able to convert it."; };
      return;
    }
    $("audioPreview").src = previewUrl;
    $("audioPreview").onerror = () => { $("engineLog").textContent = "This browser cannot preview this audio format, but the studio may still be able to convert it."; };
    if (f.size > 40 * MB) { $("waveformCanvas").hidden = true; return; } // avoid decoding large files twice in memory
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    let ctx;
    try {
      const b = await f.arrayBuffer(); ctx = new AC();
      const d = await ctx.decodeAudioData(b), a = d.getChannelData(0), c = $("waveformCanvas"), g = c.getContext("2d"), step = Math.ceil(a.length / c.width);
      if (selectedFiles[0] !== f) return;
      g.clearRect(0, 0, c.width, c.height); g.strokeStyle = "#35d6cb"; g.beginPath();
      for (let x = 0; x < c.width; x++) { let lo = 1, hi = -1; for (let j = 0; j < step; j++) { const z = a[x * step + j] || 0; if (z < lo) lo = z; if (z > hi) hi = z; } g.moveTo(x, (1 + lo) * c.height / 2); g.lineTo(x, (1 + hi) * c.height / 2); }
      g.stroke();
    } catch { $("waveformCanvas").hidden = true; } finally { if (ctx) ctx.close().catch(() => {}); }
  }
  $("chooseFile").addEventListener("click", () => input.click());
  input.addEventListener("change", () => { addFiles(input.files); input.value = ""; });
  drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("dragging"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("dragging"));
  drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("dragging"); addFiles(e.dataTransfer.files); });
  function validate() { $("startConvert").disabled = running || !(selectedFiles.length && $("rightsCheck").checked); }
  $("rightsCheck").addEventListener("change", validate);

  /* ---------- Engine status & diagnostics ---------- */
  const status = (text, state = "ok") => { const n = $("agentStatus"); n.classList.toggle("offline", state === "bad"); n.classList.toggle("busy", state === "busy"); n.innerHTML = `<i></i><span>${escapeHtml(text)}</span>`; };
  Engine.on("state", s => status(s.text, s.state === "failed" ? "bad" : s.state === "loading" ? "busy" : "ok"));
  Engine.on("log", line => { if (line && !line.startsWith("[studio]") && !/^Aborted\(\)/.test(line)) $("engineLog").textContent = String(line).slice(-220); refreshDiagnostics(); });
  let progressCurrent = 0;
  Engine.on("progress", p => { const v = Math.max(0, Math.min(100, Math.round((p || 0) * 100))); if (running && v >= progressCurrent) { progressCurrent = v; $("queueProgressLabel").dataset.file = `Current file: ${v}%`; renderProgress(); } });
  const loadWithProgress = () => Engine.load({ onProgress: (got, total, label) => status(total ? `Downloading media engine… ${Math.round(got / total * 100)}% (${fmtMB(total)})` : `Downloading media engine… ${fmtMB(got)}`, "busy") });
  function refreshDiagnostics() {
    if (!$("diagnostics").open) return;
    const caps = Engine.capabilities;
    const lines = [
      `Studio build: 1.0.4`, `User agent: ${navigator.userAgent}`,
      `Secure context: ${window.isSecureContext} · Device memory hint: ${navigator.deviceMemory ? navigator.deviceMemory + " GB" : "n/a"} · CPU threads: ${navigator.hardwareConcurrency || "n/a"}`,
      `Engine loaded: ${Engine.loaded} · Source: ${Engine.source || "—"}`,
      `Encoders: ${caps ? ["libx264", "mpeg4", "libvpx", "libopus", "libvorbis", "libmp3lame", "aac", "flac", "libwebp", "png", "mjpeg", "gif"].map(e => `${e}${caps.encoders.includes(e) ? "✓" : "✗"}`).join(" ") : "—"}`,
      `Input mounting (WORKERFS, avoids copying files into memory): ${caps ? (caps.workerfs ? "yes" : "no") : "—"}`,
      `Completed outputs held in memory: ${completedOutputs.length} (${fmtMB(completedOutputs.reduce((n, x) => n + x.blob.size, 0))})`,
      "", "Recent engine messages:", ...Engine.logTail(40)
    ];
    $("diagnosticsText").textContent = lines.join("\n");
  }
  $("diagnostics").addEventListener("toggle", refreshDiagnostics);
  $("copyDiagnostics").addEventListener("click", () => { refreshDiagnostics(); navigator.clipboard && navigator.clipboard.writeText($("diagnosticsText").textContent).then(() => toast("Diagnostics copied."), () => toast("Copy failed; select the text manually.")); });
  $("releaseEngine").addEventListener("click", () => { if (running) return toast("Cancel or finish the current job first."); Engine.reset("released by user"); refreshDiagnostics(); toast("Engine memory released."); });

  /* ---------- Failure explanations ---------- */
  function describeFailure(err, log = "", ctx = {}) {
    const msg = String((err && err.message) || err || ""), text = msg + "\n" + log;
    const kind = err && err.kind;
    if (kind === "cancelled" || /cancelled/i.test(msg)) return { message: "Cancelled.", action: "Start again when you are ready." };
    if (err && err.name === "CommandError") return { message: msg, action: "Adjust the setting and start again." };
    if (err && err.name === "ValidationError") return { message: msg, action: "Check that the file opens on your device, or choose a different file." };
    if (kind === "integrity") return { message: "The media engine download did not match the expected version, so it was not used.", action: "Reload the page. If this continues, the CDN copy may have changed — contact the site owner.", technical: msg };
    if (kind === "insecure") return { message: "The media engine needs a secure (HTTPS) page.", action: "Open the studio over https://.", technical: msg };
    if (kind === "timeout") return { message: "The media engine took too long to download or start.", action: "Check your internet connection and try again.", technical: msg };
    if (kind === "network") return { message: "The media engine could not be downloaded.", action: "Check your internet connection, disable content blockers for this site and try again.", technical: msg };
    if (kind === "memory" || /out of memory|memory access out of bounds|Cannot allocate memory|Array buffer allocation failed|OOM/i.test(text)) return { message: "Your browser ran out of memory while processing this file.", action: "Close other tabs, use a smaller or shorter file, choose a lower resolution, or try a desktop computer.", technical: msg, memory: true };
    if (/Unknown encoder|Encoder not found|encoder .* not found/i.test(text)) return { message: `The ${String(ctx.fmt || "").toUpperCase()} encoder is not available in this browser engine.`, action: "Choose a different output format.", technical: msg };
    if (/Output file .* does not contain any stream|matches no streams|does not contain any stream/i.test(text)) return { message: "The file does not contain the audio or video stream this task needs.", action: ctx.kind === "video" ? "Check that the video has sound (for audio tasks) or a picture (for video tasks)." : "Choose a task that matches this file.", technical: msg };
    if (/moov atom not found|Invalid data found when processing input|could not find codec parameters|End of file|Truncating packet|error reading header/i.test(text)) return { message: "The file looks damaged, incomplete or is in a format this engine cannot read.", action: "Check that the file plays on your device, or re-export it from the original app.", technical: msg };
    if (/Decoder .* not found|unsupported codec|Unsupported codec/i.test(text)) return { message: "The codec inside this file is not supported by the browser engine.", action: "Convert it with the app that created it, or choose another file.", technical: msg };
    if (/No output|empty output/i.test(msg)) return { message: "Processing finished but produced no usable output.", action: "Check the settings (for example the start time and duration) and try again.", technical: msg };
    if (/exceed/i.test(msg)) return { message: msg, action: "Download and clear completed outputs, or process fewer files at once." };
    return { message: "Processing failed.", action: "Try a different output format or a smaller file. Open Developer diagnostics for details.", technical: msg };
  }
  function tailOf(log, n = 6) { return String(log || "").split("\n").filter(l => l && !/^\s*(built with|configuration:|lib\w+ +\d)/.test(l)).slice(-n).join("\n"); }

  /* ---------- Settings ---------- */
  function readSettings() {
    return {
      op: $("operation").value, fmt: $("outputFormat").value, audioBitrate: $("audioQuality").value, volume: $("audioVolume").value,
      fadeIn: $("audioFadeIn").value, fadeOut: $("audioFadeOut").value, normalize: $("audioNormalize").checked,
      resolution: $("videoResolution").value, videoBitrate: $("videoBitrate").value, frameRate: $("frameRate").value, aspect: $("aspectRatio").value, quality: $("videoQuality").value,
      rotation: $("rotation").value, flip: $("flipVideo").value, cropPercent: $("cropPercent").value, speed: $("playbackSpeed").value,
      trimStart: $("trimStart").value, trimDuration: $("trimDuration").value, thumbTimes: $("thumbnailTimes").value,
      contactInterval: $("contactInterval").value, contactColumns: $("contactColumns").value, gifFps: $("gifFps").value, gifWidth: $("gifWidth").value,
      silenceThreshold: $("silenceThreshold").value, silenceDuration: $("silenceDuration").value, silenceTest: $("silenceTest").checked,
      wmPosition: $("watermarkPosition").value, wmOpacity: $("watermarkOpacity").value, wmWidth: $("watermarkWidth").value,
      replaceVolume: $("replaceVolume").value, replaceLength: $("replaceLength").value,
      imageMaxWidth: $("imageMaxWidth").value, imageQuality: $("imageQuality").value
    };
  }

  /* ---------- Size estimate ---------- */
  function updateEstimate() {
    const line = $("estimateLine");
    if (!selectedFiles.length) { line.textContent = "Estimated output size will appear when you select files and settings."; return; }
    const f = selectedFiles[0], s = readSettings(), op = s.op, fmt = s.fmt, meta = metaCache.get(f), seconds = meta && meta.duration;
    let est, note = "";
    if (op === "gif") {
      const dur = Math.min(Number(s.trimDuration) || 5, 30), w = Number(s.gifWidth), h = meta && meta.width ? Math.round(w * meta.height / meta.width) : Math.round(w * 9 / 16);
      est = w * h * Number(s.gifFps) * dur * 0.12; note = est > 15 * MB ? " That is large for a GIF — shorten the clip or lower the width/frame rate." : "";
    } else if (op === "thumbnail" || op === "contact_sheet") est = 150 * 1024 * (op === "thumbnail" ? Math.max(1, s.thumbTimes.split(/[,;\s]+/).filter(Boolean).length) : 2);
    else if (op === "convert_image") est = f.size * (fmt === "png" ? 1.5 : fmt === "webp" ? 0.5 : 0.7);
    else if (["mp3", "m4a", "ogg"].includes(fmt) && seconds) est = Number(s.audioBitrate) * 1000 / 8 * seconds;
    else if (fmt === "wav" && seconds) est = 44100 * 2 * 2 * seconds;
    else if (V.kind(f) === "video" && seconds && Number(s.videoBitrate) > 0) est = (Number(s.videoBitrate) + Number(s.audioBitrate)) * 1000 / 8 * seconds;
    else est = f.size * ({ wav: 8, flac: 4, mp3: 0.12, m4a: 0.15, ogg: 0.12, webm: 0.35, mp4: 0.45 }[fmt] || 0.5);
    line.textContent = `Estimated output for the first file: about ${fmtMB(Math.max(1024, est))}. This is only an estimate${seconds ? "" : " (inspect the file for a better one)"}; actual size depends on the content.${note}`;
  }
  ["outputFormat", "videoResolution", "videoBitrate", "frameRate", "aspectRatio", "videoQuality", "audioQuality", "gifFps", "gifWidth", "trimDuration", "thumbnailTimes", "imageMaxWidth"].forEach(id => $(id).addEventListener("change", updateEstimate));
  $("audioVolume").addEventListener("input", () => { $("volumeValue").textContent = $("audioVolume").value + "%"; updateEstimate(); });

  /* ---------- Inspect ---------- */
  async function probeFile(file) {
    if (metaCache.has(file)) return metaCache.get(file);
    const inp = await Engine.provideInput(file, `probe_0.${V.safeExtension(file)}`);
    try { const p = await Engine.probe(inp.path); metaCache.set(file, p); return p; } finally { await inp.release(); }
  }
  $("inspectFile").addEventListener("click", async () => {
    if (selectedFiles.length !== 1 || running) return;
    const b = $("inspectFile"), p = $("metadataPanel"), file = selectedFiles[0];
    b.disabled = true; b.textContent = "Inspecting…";
    try {
      await loadWithProgress();
      const m = await probeFile(file);
      const dur = m.duration ? `${Math.floor(m.duration / 60)}:${String(Math.floor(m.duration % 60)).padStart(2, "0")} (${m.duration.toFixed(2)} s)` : "—";
      const rows = { Format: m.format || V.extension(file).toUpperCase(), Duration: dur, Size: fmtMB(file.size), Dimensions: m.width ? `${m.width}×${m.height}` : "—", "Frame rate": m.fps ? `${m.fps} fps` : "—", Bitrate: m.bitrateKbps ? `${m.bitrateKbps} kb/s` : "—", "Video codec": m.videoCodec || "none", "Audio codec": m.audioCodec || "none", "Audio sample rate": m.sampleRate ? `${m.sampleRate} Hz` : "—", "Audio channels": m.channels || "—" };
      p.innerHTML = `<h4>MEDIA INFORMATION</h4><div class="metadata-grid">${Object.entries(rows).map(([k, v]) => `<div>${escapeHtml(k)}<b>${escapeHtml(v)}</b></div>`).join("")}</div>${!m.hasVideo && !m.hasAudio ? "<p class=\"field-note warn\">No readable audio or video stream was found. The file may be damaged or unsupported.</p>" : ""}`;
      p.hidden = false; updateEstimate();
    } catch (e) { const d = describeFailure(e); p.textContent = `Unable to inspect this media: ${d.message} ${d.action}`; p.hidden = false; }
    finally { b.disabled = false; b.innerHTML = "Inspect media details <span>↗</span>"; }
  });

  /* ---------- Output manager ---------- */
  function outputBytes() { return completedOutputs.reduce((n, x) => n + x.blob.size, 0); }
  function revokeOutputPreviews() { completedOutputs.forEach(x => { if (x.previewUrl) URL.revokeObjectURL(x.previewUrl); }); }
  function renderOutputManager() {
    const box = $("outputManager"), list = $("outputList");
    if (!completedOutputs.length) { box.hidden = true; list.innerHTML = ""; $("downloadBatchZip").disabled = true; return; }
    box.hidden = false; $("downloadBatchZip").disabled = running;
    list.innerHTML = completedOutputs.map((x, i) => `<div class="output-row">${x.previewUrl ? `<img class="output-thumb" src="${x.previewUrl}" alt="">` : `<span class="output-thumb kind">${escapeHtml(x.ext.toUpperCase())}</span>`}<label><input type="checkbox" data-output-include="${i}" ${x.include !== false ? "checked" : ""}> Include</label><input type="text" maxlength="140" data-output-name="${i}" value="${escapeHtml(x.name)}" aria-label="Output filename"><span>${fmtMB(x.blob.size)}</span><button type="button" class="small-action" data-output-download="${i}">Download</button></div>`).join("");
    list.querySelectorAll("[data-output-include]").forEach(el => el.addEventListener("change", () => { completedOutputs[+el.dataset.outputInclude].include = el.checked; }));
    list.querySelectorAll("[data-output-name]").forEach(el => el.addEventListener("change", () => {
      const i = +el.dataset.outputName, ext = "." + completedOutputs[i].ext;
      let typed = V.sanitizeFilename(el.value, "media-output");
      if (!typed.toLowerCase().endsWith(ext)) typed = typed.replace(/\.[a-z0-9]{1,5}$/i, "") + ext;
      completedOutputs[i].name = typed; el.value = typed;
    }));
    list.querySelectorAll("[data-output-download]").forEach(el => el.addEventListener("click", () => { const x = completedOutputs[+el.dataset.outputDownload]; saveBlob(x.blob, x.name); }));
  }
  function addOutput(blob, name, ext) {
    if (outputBytes() + blob.size > LIM.maxOutputMB * MB) throw new Error(`Keeping this result would exceed the ${LIM.maxOutputMB} MB in-browser output limit.`);
    const previewUrl = ["jpg", "png", "webp", "gif"].includes(ext) && blob.size < 15 * MB ? URL.createObjectURL(blob) : null;
    completedOutputs.push({ name, blob, ext, include: true, previewUrl });
    renderOutputManager();
    if ($("autoDownload").checked) saveBlob(blob, name);
  }
  let jszipPromise = null;
  function loadJSZip() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    if (!jszipPromise) jszipPromise = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "./vendor/jszip/jszip.min.js"; s.onload = () => window.JSZip ? res(window.JSZip) : rej(new Error("JSZip did not initialise")); s.onerror = () => { jszipPromise = null; rej(new Error("The ZIP library could not be loaded from this site.")); }; document.head.appendChild(s); });
    return jszipPromise;
  }
  async function downloadZip() {
    const chosen = completedOutputs.filter(x => x.include !== false);
    if (!chosen.length) throw new Error("Select at least one completed output for the ZIP.");
    const total = chosen.reduce((n, x) => n + x.blob.size, 0);
    if (total > LIM.maxOutputMB * MB) throw new Error(`The ZIP would exceed the ${LIM.maxOutputMB} MB browser memory limit. Download large files individually.`);
    const JSZip = await loadJSZip(), zip = new JSZip(), names = V.uniqueNames(chosen.map(x => x.name));
    chosen.forEach((x, i) => zip.file(names[i], x.blob, { compression: ["mp4", "webm", "mp3", "m4a", "ogg", "jpg", "webp", "gif", "png", "flac"].includes(x.ext) ? "STORE" : "DEFLATE" }));
    const btn = $("downloadBatchZip"); btn.disabled = true;
    try {
      const blob = await zip.generateAsync({ type: "blob", compressionOptions: { level: 5 } }, meta => { btn.textContent = `Building ZIP… ${Math.round(meta.percent)}%`; });
      if (!blob || !blob.size) throw new Error("The ZIP file came out empty.");
      saveBlob(blob, `techmin-media-results-${new Date().toISOString().slice(0, 10)}.zip`);
      audit("Batch ZIP downloaded", `${chosen.length} file(s)`);
    } finally { btn.textContent = "Download results as ZIP"; btn.disabled = !completedOutputs.length || running; }
  }
  $("downloadBatchZip").addEventListener("click", () => downloadZip().catch(e => toast(`ZIP creation failed: ${e.message}`)));
  $("clearOutputs").addEventListener("click", () => { revokeOutputPreviews(); completedOutputs = []; renderOutputManager(); audit("Completed outputs cleared from browser memory"); toast("Completed outputs cleared from memory."); });

  const checkFile = f => V.validateFile(f).catch(e => { throw Object.assign(new Error(e.message), { name: "ValidationError" }); });

  /* ---------- Auxiliary inputs ---------- */
  async function validateImageFile(file, label, maxMB) {
    if (!file) throw new M.CommandError(`Choose a ${label}.`);
    if (file.size <= 0 || file.size > maxMB * MB) throw new M.CommandError(`The ${label} must be between 1 byte and ${maxMB} MB.`);
    const info = await V.validateFile(file).catch(() => null);
    if (!info || info.kind !== "image" || !["png", "jpg", "jpeg", "webp", "gif"].includes(info.extension)) throw new M.CommandError(`The ${label} must be a valid PNG, JPEG, WebP or GIF image.`);
    return info;
  }
  let replacementUrl = null;
  $("replacementAudio").addEventListener("change", () => {
    if (replacementUrl) URL.revokeObjectURL(replacementUrl);
    const f = $("replacementAudio").files[0], a = $("replacementPreview");
    if (f && V.kind(f) === "audio") { replacementUrl = URL.createObjectURL(f); a.src = replacementUrl; a.hidden = false; }
    else { replacementUrl = null; a.removeAttribute("src"); a.hidden = true; if (f) toast("The replacement track must be an audio file."); }
  });
  $("watermarkFile").addEventListener("change", () => { $("watermarkPreviewImage").hidden = true; });

  let wmPreviewUrl = null;
  $("previewWatermark").addEventListener("click", async () => {
    const btn = $("previewWatermark");
    if (running) return toast("Wait for the current job to finish.");
    const video = selectedFiles.find(f => V.kind(f) === "video");
    if (!video) return toast("Add a video file first.");
    btn.disabled = true; btn.textContent = "Rendering preview…";
    let inp, wm;
    try {
      const wf = $("watermarkFile").files[0], wi = await validateImageFile(wf, "watermark image", LIM.maxWatermarkMB);
      await V.validateFile(video);
      await loadWithProgress();
      const probe = await probeFile(video);
      inp = await Engine.provideInput(video, `in_p.${V.safeExtension(video)}`);
      wm = await Engine.provideInput(wf, `wm_p.${wi.safeExtension}`);
      const job = M.buildJob({ ...readSettings(), op: "watermark_preview" }, { input: inp.path, kind: "video", probe, watermark: wm.path, encoders: Engine.capabilities.encoders });
      const r = await Engine.exec(job.steps[0].args);
      const data = await Engine.readOutput(job.outputs[0].fsName).catch(() => null);
      await Engine.removeFile(job.outputs[0].fsName);
      if (r.code !== 0 || !data || !data.length) throw Object.assign(new Error("No output"), { log: r.log });
      if (wmPreviewUrl) URL.revokeObjectURL(wmPreviewUrl);
      wmPreviewUrl = URL.createObjectURL(new Blob([data], { type: "image/jpeg" }));
      const img = $("watermarkPreviewImage"); img.src = wmPreviewUrl; img.hidden = false;
    } catch (e) { const d = describeFailure(e, e.log); toast(`Preview failed: ${d.message} ${d.action}`); }
    finally { if (inp) await inp.release(); if (wm) await wm.release(); btn.disabled = false; btn.textContent = "Preview watermark on first video"; }
  });

  /* ---------- Image conversion (browser canvas, FFmpeg fallback) ---------- */
  async function convertImageWithCanvas(file, s) {
    const type = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" }[s.fmt];
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch { bmp = await createImageBitmap(file); }
    try {
      let w = bmp.width, h = bmp.height;
      if (w * h > 60e6) throw new M.CommandError("This image is too large to convert in the browser (over 60 megapixels).");
      const maxW = s.imageMaxWidth !== "original" ? Number(s.imageMaxWidth) : 0;
      if (maxW && w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const g = c.getContext("2d");
      if (s.fmt === "jpg") { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); }
      g.imageSmoothingQuality = "high"; g.drawImage(bmp, 0, 0, w, h);
      const blob = await new Promise(res => c.toBlob(res, type, Number(s.imageQuality)));
      c.width = c.height = 0;
      if (!blob) throw new Error("The browser could not encode the image.");
      return blob.type === type ? blob : null; // e.g. Safari may return PNG when asked for WebP
    } finally { bmp.close && bmp.close(); }
  }

  /* ---------- Queue ---------- */
  const OP_LABEL = op => (V.OPERATIONS[op] || {}).label || op;
  function renderProgress() {
    const lab = $("queueProgressLabel");
    lab.textContent = `${lab.dataset.queue || ""}${lab.dataset.file ? " · " + lab.dataset.file : ""}`;
  }
  function setQueueProgress(doneCount, total) {
    const pct = total ? Math.round(doneCount / total * 100) : 0;
    $("queueProgressPercent").textContent = pct + "%"; $("queueProgressBar").style.width = pct + "%"; $("queueProgressTrack").setAttribute("aria-valuenow", String(pct));
    $("queueProgressLabel").dataset.queue = `${doneCount} of ${total} completed`; renderProgress();
  }
  function makeRow(fileName, op, fmt) {
    const row = document.createElement("div"); row.className = "queue-result";
    row.innerHTML = `<div class="qr-head"><b>${escapeHtml(OP_LABEL(op))}</b> · <span class="qr-file">${escapeHtml(fileName)}</span> → ${escapeHtml(String(fmt).toUpperCase())}<span class="qr-state">waiting</span></div><div class="qr-body"></div>`;
    $("queueResults").appendChild(row);
    return {
      state: t => { row.querySelector(".qr-state").textContent = t; },
      ok: (text, notes = []) => { row.classList.add("done"); row.querySelector(".qr-state").textContent = "done"; row.querySelector(".qr-body").innerHTML = `<p>✓ ${escapeHtml(text)}</p>${notes.map(n => `<p class="qr-note">${escapeHtml(n)}</p>`).join("")}`; },
      fail: d => { row.classList.add("failed"); row.querySelector(".qr-state").textContent = d.message === "Cancelled." ? "cancelled" : "failed"; row.querySelector(".qr-body").innerHTML = `<p>${escapeHtml(d.message)}</p>${d.action ? `<p class="qr-action">What to do: ${escapeHtml(d.action)}</p>` : ""}${d.technical ? `<details><summary>Technical details</summary><pre>${escapeHtml(d.technical)}</pre></details>` : ""}`; }
    };
  }
  function outputName(file, suffix, ext) {
    const base = V.sanitizeFilename(String(file.name || "media").replace(/\.[^.]+$/, ""), "media", 80);
    return V.sanitizeFilename(`${V.sanitizeFragment($("namePrefix").value)}${base}${suffix || ""}${V.sanitizeFragment($("nameSuffix").value)}.${ext}`);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function setRunning(on) {
    running = on;
    $("startConvert").textContent = on ? "Processing in browser…" : "Start processing ↗";
    $("pauseQueue").disabled = !on; $("cancelQueue").disabled = !on;
    if (!on) $("pauseQueue").textContent = "Pause queue";
    $("operation").disabled = on; $("chooseFile").disabled = on; $("inspectFile").disabled = on; $("previewWatermark").disabled = on;
    validate(); renderBatch(); renderOutputManager();
  }
  $("pauseQueue").addEventListener("click", () => { paused = !paused; $("pauseQueue").textContent = paused ? "Resume queue" : "Pause queue"; audit(paused ? "Queue paused" : "Queue resumed"); });
  $("cancelQueue").addEventListener("click", () => {
    if (!running) return;
    cancelRequested = true; paused = false;
    Engine.reset("stopped to cancel the job");
    $("jobMessage").className = "job-message"; $("jobMessage").textContent = "Cancelling…";
    audit("Cancellation requested");
  });

  /* The WebAssembly heap only grows; long sessions fragment it. Recycle the engine every few jobs. */
  const RECYCLE_AFTER_JOBS = 12;
  let engineJobs = 0;
  Engine.on("state", st => { if (st.state === "ready" || st.state === "idle") engineJobs = 0; });
  async function maybeRecycleEngine() {
    if (engineJobs >= RECYCLE_AFTER_JOBS && Engine.loaded) { Engine.reset("recycled to keep memory use low"); await loadWithProgress(); }
  }
  /* Executes one job's steps and collects outputs. Returns array of {blob, ext, suffix}. */
  async function runSteps(job) {
    engineJobs++;
    const results = [];
    for (const st of job.steps) {
      if (cancelRequested) throw new Engine.EngineError("Processing cancelled.", "cancelled");
      const r = await Engine.exec(st.args);
      if (cancelRequested) throw new Engine.EngineError("Processing cancelled.", "cancelled");
      const outs = [];
      for (const name of st.outputs) { const data = await Engine.readOutput(name).catch(() => null); await Engine.removeFile(name); outs.push({ name, data }); }
      if (r.code !== 0 || outs.some(o => !o.data || !o.data.length)) throw Object.assign(new Error(r.code !== 0 ? `FFmpeg exited with code ${r.code}` : "No output was produced (empty output)."), { log: r.log });
      outs.forEach(o => { const spec = job.outputs.find(x => x.fsName === o.name); results.push({ blob: new Blob([o.data], { type: spec.mime }), ext: spec.ext, suffix: spec.suffix }); });
    }
    return results;
  }

  $("startConvert").addEventListener("click", async () => {
    if (running || !selectedFiles.length || !$("rightsCheck").checked) return;
    const files = [...selectedFiles], s = readSettings(), op = s.op, msg = $("jobMessage"), results = $("queueResults");
    cancelRequested = false; paused = false; progressCurrent = 0;
    results.innerHTML = ""; msg.className = "job-message"; msg.textContent = "";
    $("queueProgress").hidden = false; $("queueProgressLabel").dataset.file = ""; setQueueProgress(0, op === "merge_video" ? 1 : files.length);
    setRunning(true);
    let done = 0, failed = 0, memoryTrouble = false, bytesIn = 0;
    try {
      if (op !== "convert_image") {
        status("Preparing browser media engine…", "busy");
        await loadWithProgress();
      }
      if (op === "merge_video") {
        const row = makeRow(`${files.length} videos`, op, s.fmt), mounts = [];
        try {
          if (files.length < 2) throw new M.CommandError("Select at least two videos to merge.");
          await maybeRecycleEngine();
          const mergeInputs = [];
          for (let i = 0; i < files.length; i++) {
            if (cancelRequested) throw new Engine.EngineError("Processing cancelled.", "cancelled");
            row.state(`checking ${i + 1}/${files.length}`);
            let info;
            try { info = await V.validateFile(files[i]); } catch (e) { throw new M.CommandError(`Input ${i + 1} (${files[i].name}): ${e.message}`); }
            if (info.kind !== "video") throw new M.CommandError(`Input ${i + 1} (${files[i].name}) is not a video. Merging accepts video files only.`);
            const probe = await probeFile(files[i]);
            if (!probe.hasVideo) throw new M.CommandError(`Input ${i + 1} (${files[i].name}) has no readable video stream.`);
            const inp = await Engine.provideInput(files[i], `in_${i}.${info.safeExtension}`); mounts.push(inp);
            mergeInputs.push({ name: inp.path, probe }); bytesIn += files[i].size;
          }
          const job = M.buildJob(s, { input: mergeInputs[0].name, kind: "video", probe: mergeInputs[0].probe, mergeInputs, encoders: Engine.capabilities.encoders });
          row.state("merging");
          const [res] = await runSteps(job);
          const name = V.sanitizeFilename(`${V.sanitizeFragment($("namePrefix").value)}merged-video${V.sanitizeFragment($("nameSuffix").value)}.${res.ext}`);
          addOutput(res.blob, name, res.ext);
          done = 1; row.ok(`${files.length} videos merged as ${name} (${fmtMB(res.blob.size)}, ${job.canvas.width}×${job.canvas.height} at ${job.canvas.fps} fps)`, job.notes);
          recordHistory({ filename: name, operation: op, status: "Success" }); audit("Videos merged", `${files.length} inputs → ${job.canvas.width}×${job.canvas.height}`);
        } catch (e) {
          const d = describeFailure(e, e.log, { fmt: s.fmt, kind: "video" }); if (d.memory) memoryTrouble = true;
          if (d.message !== "Cancelled.") { failed = 1; recordHistory({ filename: `${files.length} videos`, operation: op, status: "Failed" }); audit("Merge failed", d.message); }
          row.fail(d);
        } finally { for (const m of mounts) await m.release(); }
        setQueueProgress(1, 1);
      } else {
        for (let i = 0; i < files.length; i++) {
          const file = files[i], row = makeRow(file.name, op, s.fmt);
          if (cancelRequested) { row.fail({ message: "Cancelled." }); continue; }
          progressCurrent = 0; $("queueProgressLabel").dataset.file = ""; renderProgress();
          let attempt = 0;
          for (;;) {
            const mounts = [];
            try {
              while (paused && !cancelRequested) { row.state("paused"); await wait(200); }
              if (cancelRequested) throw new Engine.EngineError("Processing cancelled.", "cancelled");
              row.state(attempt ? "retrying" : "checking");
              const info = await checkFile(file);
              const reason = V.validateOperation(info.kind, op, s.fmt);
              if (reason) throw new M.CommandError(reason);
              if (op !== "convert_image") await maybeRecycleEngine();
              let outputs;
              if (op === "convert_image") {
                row.state("converting");
                let blob = null;
                try { blob = await convertImageWithCanvas(file, s); } catch (e) { if (e.name === "CommandError") throw e; blob = null; }
                if (blob) outputs = [{ blob, ext: s.fmt, suffix: "" }];
                else {
                  row.state("loading engine"); await loadWithProgress();
                  const inp = await Engine.provideInput(file, `in_${i}.${info.safeExtension}`); mounts.push(inp);
                  outputs = await runSteps(M.buildJob(s, { input: inp.path, kind: "image", probe: {}, encoders: Engine.capabilities.encoders }));
                }
              } else {
                const ctx = { kind: info.kind, encoders: Engine.capabilities.encoders };
                if (op === "watermark_video") { const wf = $("watermarkFile").files[0], wi = await validateImageFile(wf, "watermark image", LIM.maxWatermarkMB); const wm = await Engine.provideInput(wf, `wm_${i}.${wi.safeExtension}`); mounts.push(wm); ctx.watermark = wm.path; }
                if (op === "replace_audio") {
                  const af = $("replacementAudio").files[0];
                  if (!af) throw new M.CommandError("Choose a replacement audio file.");
                  if (af.size > LIM.maxFileMB * MB) throw new M.CommandError(`The replacement audio is larger than ${LIM.maxFileMB} MB.`);
                  const ai = await checkFile(af); if (ai.kind !== "audio") throw new M.CommandError("The replacement track must be an audio file.");
                  const ra = await Engine.provideInput(af, `ra_${i}.${ai.safeExtension}`); mounts.push(ra); ctx.replacementAudio = ra.path;
                }
                row.state("reading");
                ctx.probe = await probeFile(file);
                if (!ctx.probe.hasAudio && !ctx.probe.hasVideo) throw Object.assign(new Error("Invalid data found when processing input"), { log: "" });
                const inp = await Engine.provideInput(file, `in_${i}.${info.safeExtension}`); mounts.push(inp); ctx.input = inp.path;
                const job = M.buildJob(s, ctx);
                row.state("processing");
                outputs = await runSteps(job);
                outputs.notes = job.notes.concat(attempt ? ["The engine was restarted and this file was retried after a memory error."] : []);
              }
              if (attempt === 0) bytesIn += file.size;
              const names = outputs.map(o => { const name = outputName(file, o.suffix, o.ext); addOutput(o.blob, name, o.ext); return `${name} (${fmtMB(o.blob.size)})`; });
              done++; row.ok(`${names.join(", ")}`, outputs.notes || []);
              recordHistory({ filename: names.join(", ").slice(0, 200), operation: op, status: "Success" }); audit("Browser processing completed", `${file.name} → ${outputs.length} output(s)`);
              break;
            } catch (e) {
              const d = describeFailure(e, e.log, { fmt: s.fmt, kind: V.kind(file) });
              const crashed = d.memory || (e && e.kind === "crash");
              if (crashed) Engine.reset(d.memory ? "restarted after running out of memory" : "restarted after an engine error");
              if (crashed && attempt === 0 && !cancelRequested) { attempt++; continue; } // mounts are released in finally
              if (d.memory) memoryTrouble = true;
              if (d.message !== "Cancelled.") { failed++; recordHistory({ filename: file.name, operation: op, status: "Failed" }); audit("Browser processing failed", `${file.name}: ${d.message}`); }
              row.fail(d);
              break;
            } finally { for (const m of mounts) await m.release(); }
          }
          setQueueProgress(i + 1, files.length);
        }
      }
      const tail = cancelRequested ? " Remaining files were cancelled." : "";
      msg.className = failed || cancelRequested ? "job-message error" : "job-message success";
      msg.textContent = done === 0 && failed === 0 && cancelRequested ? "Cancelled. Nothing was processed." : `Finished: ${done} successful, ${failed} failed.${tail}${completedOutputs.length ? " Your results are listed under Completed outputs." : ""}`;
    } catch (e) {
      const d = describeFailure(e);
      msg.className = "job-message error";
      msg.textContent = `${d.message} ${d.action || ""}`;
      if (d.technical) $("engineLog").textContent = d.technical.slice(0, 300);
    } finally {
      if (memoryTrouble) toast("The engine was restarted to free memory. Try smaller files if this repeats.");
      else if (!cancelRequested && bytesIn > 120 * MB && Engine.loaded) Engine.reset("released after a large job to free memory");
      if (cancelRequested) status("Cancelled · engine reloads when next used", "ok");
      else if (Engine.loaded) status("Browser media engine ready");
      setRunning(false); refreshDiagnostics();
    }
  });

  /* ---------- Techmin Console (optional) ---------- */
  try { window.TechminConsoleAdapter.init({ root: $("locationPanel"), audit }); } catch (e) { $("locationStatus").textContent = "Techmin Console is unavailable. Media tools work normally."; }

  /* ---------- Start ---------- */
  updateOperationUI();
  status(window.WebAssembly ? "Browser-only mode · media stays in this tab" : "This browser does not support WebAssembly", window.WebAssembly ? "ok" : "bad");
  if (!window.WebAssembly) { $("jobMessage").className = "job-message error"; $("jobMessage").textContent = "This browser cannot run the media engine (WebAssembly is unavailable). Use a current version of Chrome, Edge, Firefox or Safari."; }
  else if (!window.isSecureContext) { $("jobMessage").className = "job-message error"; $("jobMessage").textContent = "Open this page over HTTPS. The media engine is verified with browser cryptography that only works on secure pages."; }
})();
