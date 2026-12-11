/*
 * TECHMIN MEDIA STUDIO — FFmpeg command builder.
 * Pure functions (no DOM, no network). The same code builds the commands run
 * by the browser WebAssembly engine and by the Node/system-FFmpeg test suite.
 *
 * buildJob(settings, ctx) -> { steps:[{args, outputs:[fsName]}], outputs:[{fsName, ext, mime, suffix}], notes:[] }
 *   settings: values read from the UI (see app.js readSettings()).
 *   ctx: { input, kind, probe:{duration,hasAudio,hasVideo,width,height}, encoders:[...],
 *          watermark, replacementAudio, mergeInputs:[{name, probe}] }
 */
(() => {
  "use strict";
  const root = typeof window !== "undefined" ? window : globalThis;
  const V = root.TechminMediaValidation || (typeof require === "function" ? require("./media-validation.js") : null);

  const AUDIO_FORMATS = ["mp3", "wav", "m4a", "flac", "ogg"];
  const MPEG4_Q = { 18: 2, 23: 3, 28: 5, 32: 8 };          // fallback encoder quantiser
  const VP8_CRF = { 18: 10, 23: 16, 28: 24, 32: 32 };
  const MAX_THUMBNAILS = 12;
  const GIF_PALETTE_BUDGET = 160 * 1024 * 1024;              // bytes of buffered RGBA frames

  class CommandError extends Error { constructor(message) { super(message); this.name = "CommandError"; } }
  const fail = m => { throw new CommandError(m); };

  function num(v, label, { min = -Infinity, max = Infinity, fallback } = {}) {
    if ((v === "" || v === null || v === undefined) && fallback !== undefined) return fallback;
    const n = Number(v);
    if (!Number.isFinite(n) || n < min || n > max) fail(`Enter a valid ${label}${Number.isFinite(min) && Number.isFinite(max) ? ` (${min}–${max})` : ""}.`);
    return n;
  }
  const fmtNum = n => String(Math.round(n * 1000) / 1000);

  /* "75", "1:15", "00:01:15.5" -> seconds */
  function parseTime(value) {
    const s = String(value).trim();
    if (!s) return NaN;
    if (/^\d+(\.\d+)?$/.test(s)) return Number(s);
    const m = s.match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:\.\d+)?)$/);
    if (!m) return NaN;
    return Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  function parseTimestamps(text, duration) {
    const parts = String(text || "").split(/[,;\s]+/).filter(Boolean);
    if (!parts.length) fail("Enter at least one thumbnail timestamp, e.g. 1, 5, 12.5 or 0:45.");
    if (parts.length > MAX_THUMBNAILS) fail(`A maximum of ${MAX_THUMBNAILS} thumbnail timestamps can be extracted at once.`);
    return parts.map(p => {
      const t = parseTime(p);
      if (!Number.isFinite(t) || t < 0) fail(`"${p}" is not a valid timestamp. Use seconds (12.5) or minutes:seconds (1:05).`);
      if (duration && t >= duration) fail(`Timestamp ${p} is beyond the end of the video (${fmtNum(duration)} s).`);
      return t;
    });
  }

  /* Parse FFmpeg "-i" log output into stream facts. */
  function parseProbeLog(text) {
    const t = String(text || "");
    const d = t.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    const duration = d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : null;
    const vLine = (t.match(/Stream #\d+:\d+[^\n]*?: Video: [^\n]*/g) || []).find(l => !/attached pic/.test(l)) || "";
    const aLine = (t.match(/Stream #\d+:\d+[^\n]*?: Audio: [^\n]*/) || [""])[0];
    const dims = vLine.match(/\b(\d{2,5})x(\d{2,5})\b/);
    const fps = vLine.match(/([\d.]+)\s*fps/);
    const bitrate = t.match(/bitrate:\s*(\d+)\s*kb\/s/);
    const rotate = t.match(/rotate\s*:\s*(-?\d+)/) || t.match(/rotation of (-?[\d.]+) degrees/);
    return {
      duration: duration && duration > 0 ? duration : null,
      hasVideo: !!vLine, hasAudio: !!aLine,
      width: dims ? Number(dims[1]) : null, height: dims ? Number(dims[2]) : null,
      fps: fps ? Number(fps[1]) : null,
      bitrateKbps: bitrate ? Number(bitrate[1]) : null,
      videoCodec: vLine ? (vLine.match(/Video:\s*([^,\s]+)/) || [])[1] || null : null,
      audioCodec: aLine ? (aLine.match(/Audio:\s*([^,\s]+)/) || [])[1] || null : null,
      sampleRate: aLine ? Number((aLine.match(/(\d{4,6})\s*Hz/) || [])[1]) || null : null,
      channels: aLine ? ((aLine.match(/Hz,\s*([^,]+)/) || [])[1] || null) : null,
      rotation: rotate ? Number(rotate[1]) : null,
      format: (t.match(/Input #0,\s*([^,]+)/) || [])[1] || null
    };
  }

  const has = (ctx, enc) => (ctx.encoders || []).includes(enc);

  function audioCodecArgs(fmt, s) {
    const ab = `${num(s.audioBitrate, "audio bitrate", { min: 32, max: 320, fallback: 192 })}k`;
    switch (fmt) {
      case "mp3": return ["-c:a", "libmp3lame", "-b:a", ab];
      case "m4a": return ["-c:a", "aac", "-b:a", ab];
      case "wav": return ["-c:a", "pcm_s16le"];
      case "flac": return ["-c:a", "flac"];
      case "ogg": return ["-c:a", "libvorbis", "-b:a", ab];
      default: return fail(`Unsupported audio format ${fmt}.`);
    }
  }

  function videoCodecArgs(fmt, s, ctx) {
    const vb = Number(s.videoBitrate) || 0;
    const q = [18, 23, 28, 32].includes(Number(s.quality)) ? Number(s.quality) : 23;
    const ab = `${num(s.audioBitrate, "audio bitrate", { min: 32, max: 320, fallback: 192 })}k`;
    if (fmt === "mp4") {
      let v;
      if (has(ctx, "libx264")) v = ["-c:v", "libx264", "-preset", "veryfast", ...(vb > 0 ? ["-b:v", `${vb}k`, "-maxrate", `${vb}k`, "-bufsize", `${vb * 2}k`] : ["-crf", String(q)]), "-pix_fmt", "yuv420p", "-profile:v", "high"];
      else if (!ctx.encoders || has(ctx, "mpeg4")) v = ["-c:v", "mpeg4", ...(vb > 0 ? ["-b:v", `${vb}k`] : ["-q:v", String(MPEG4_Q[q])]), "-pix_fmt", "yuv420p"];
      else fail("This browser engine has no MP4 video encoder. Choose WebM instead.");
      return { v, a: ["-c:a", "aac", "-b:a", ab], tail: ["-movflags", "+faststart"] };
    }
    if (fmt === "webm") {
      if (ctx.encoders && !has(ctx, "libvpx")) fail("This browser engine has no WebM (VP8) encoder. Choose MP4 instead.");
      if (ctx.encoders && !has(ctx, "libopus")) fail("This browser engine has no Opus audio encoder for WebM. Choose MP4 instead.");
      return { v: ["-c:v", "libvpx", "-deadline", "realtime", "-cpu-used", "8", "-b:v", `${vb > 0 ? vb : 1000}k`, "-crf", String(VP8_CRF[q]), "-pix_fmt", "yuv420p"], a: ["-c:a", "libopus", "-b:a", ab], tail: [] };
    }
    return fail(`Unsupported video format ${fmt}.`);
  }

  const RATIOS = { "16:9": [16, 9], "9:16": [9, 16], "1:1": [1, 1], "4:5": [4, 5] };
  const EVEN = "scale=trunc(iw/2)*2:trunc(ih/2)*2";
  const even = n => Math.max(2, Math.round(n / 2) * 2);

  function canvasFilters(s) {
    const res = s.resolution, ratio = s.aspect;
    if ((res === "original" || !res) && (ratio === "keep" || !ratio)) return [];
    const h = res === "original" || !res ? 1080 : num(res, "resolution", { min: 144, max: 4320 });
    if (ratio && ratio !== "keep") {
      const r = RATIOS[ratio] || fail("Unknown aspect ratio.");
      const w = even(h * r[0] / r[1]), hh = even(h);
      return [`scale=${w}:${hh}:force_original_aspect_ratio=decrease`, `pad=${w}:${hh}:(ow-iw)/2:(oh-ih)/2`, "setsar=1"];
    }
    return [`scale=-2:${even(h)}`];
  }

  function audioFilters(s, ctx, effectiveDuration, { allowFadeOutByDuration = true } = {}) {
    const af = [];
    const vol = num(s.volume, "audio volume", { min: 0, max: 200, fallback: 100 }) / 100;
    if (vol !== 1) af.push(`volume=${fmtNum(vol)}`);
    const fadeIn = num(s.fadeIn, "audio fade-in", { min: 0, max: 60, fallback: 0 });
    const fadeOut = num(s.fadeOut, "audio fade-out", { min: 0, max: 60, fallback: 0 });
    if (fadeIn > 0) af.push(`afade=t=in:st=0:d=${fmtNum(fadeIn)}`);
    if (fadeOut > 0) {
      if (allowFadeOutByDuration && effectiveDuration) af.push(`afade=t=out:st=${fmtNum(Math.max(0, effectiveDuration - fadeOut))}:d=${fmtNum(fadeOut)}`);
      else af.push(`areverse,afade=t=in:st=0:d=${fmtNum(fadeOut)},areverse`); // fallback: buffers the whole track in memory
    }
    if (s.normalize) af.push("loudnorm=I=-16:TP=-1.5:LRA=11");
    if (vol > 1 && !s.normalize) af.push("alimiter=limit=0.97:level=disabled");
    return af;
  }

  function out(ext, suffix = "", fsName) { return { fsName: fsName || `out_0.${ext}`, ext, mime: V.MIME[ext] || "application/octet-stream", suffix }; }

  function buildJob(s, ctx) {
    const op = s.op, fmt = s.fmt, kind = ctx.kind, probe = ctx.probe || {};
    const reason = op === "watermark_preview" ? V.validateOperation(kind, "watermark_video", "mp4") : V.validateOperation(kind, op, fmt);
    if (reason) fail(reason);
    const input = ctx.input;
    const notes = [];

    if (op === "thumbnail") {
      const times = parseTimestamps(s.thumbTimes, probe.duration);
      const outputs = times.map((t, i) => out(fmt, times.length > 1 ? `-thumb-${String(i + 1).padStart(2, "0")}` : "-thumb", `out_${i}.${fmt}`));
      const steps = times.map((t, i) => ({ args: ["-ss", fmtNum(t), "-i", input, "-frames:v", "1", "-vf", "scale='min(1280,iw)':-2", ...(fmt === "jpg" ? ["-q:v", "3"] : []), "-update", "1", outputs[i].fsName], outputs: [outputs[i].fsName] }));
      return { steps, outputs, notes };
    }

    if (op === "contact_sheet") {
      const cols = Math.max(2, Math.min(5, Math.round(num(s.contactColumns, "column count", { min: 2, max: 5, fallback: 3 }))));
      const rows = 3, frames = cols * rows;
      let interval = s.contactInterval === "" || s.contactInterval == null || Number(s.contactInterval) === 0 ? null : num(s.contactInterval, "thumbnail interval", { min: 0.1, max: 3600 });
      if (!interval) {
        if (!probe.duration) fail("Enter a thumbnail interval; the video duration could not be detected.");
        interval = Math.max(0.1, probe.duration / frames);
        notes.push(`Automatic interval: one frame every ${fmtNum(interval)} s.`);
      } else if (probe.duration && interval * frames > probe.duration * 1.05) {
        notes.push(`Only about ${Math.max(1, Math.floor(probe.duration / interval))} of ${frames} tiles can be filled at this interval; the rest will be black. Leave the interval empty for automatic spacing.`);
      }
      const o = out(fmt, "-contact-sheet");
      return { steps: [{ args: ["-i", input, "-vf", `fps=1/${fmtNum(interval)},scale=320:-2:flags=lanczos,tile=${cols}x${rows}:nb_frames=${frames}:padding=8:margin=8:color=black`, "-frames:v", "1", ...(fmt === "jpg" ? ["-q:v", "3"] : []), "-update", "1", o.fsName], outputs: [o.fsName] }], outputs: [o], notes };
    }

    if (op === "gif") {
      const start = num(s.trimStart, "GIF start time", { min: 0, fallback: 0 });
      let dur = num(s.trimDuration, "GIF duration", { min: 0.1, max: 30, fallback: 5 });
      if (probe.duration) {
        if (start >= probe.duration) fail(`The GIF start time is beyond the end of the video (${fmtNum(probe.duration)} s).`);
        dur = Math.min(dur, probe.duration - start);
      }
      const fps = Math.round(num(s.gifFps, "GIF frame rate", { min: 2, max: 25, fallback: 12 }));
      const width = Math.round(num(s.gifWidth, "GIF width", { min: 120, max: 800, fallback: 480 }));
      const aspect = probe.width && probe.height ? probe.height / probe.width : 9 / 16;
      const frameBytes = width * Math.round(width * aspect) * 4;
      const totalFrames = Math.ceil(fps * dur);
      const palette = frameBytes * totalFrames <= GIF_PALETTE_BUDGET;
      const base = `fps=${fps},scale=${width}:-2:flags=lanczos`;
      const vf = palette ? `${base},split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4` : base;
      if (!palette) notes.push("Long/large GIF: using single-pass colour conversion to limit memory use; colours may look less smooth.");
      const o = out("gif");
      return { steps: [{ args: ["-ss", fmtNum(start), "-t", fmtNum(dur), "-i", input, "-filter_complex", `[0:v]${vf}`, "-loop", "0", o.fsName], outputs: [o.fsName] }], outputs: [o], notes, estimate: { gifFrames: totalFrames, width, palette } };
    }

    if (op === "remove_silence") {
      const th = num(s.silenceThreshold, "silence threshold", { min: -80, max: -20, fallback: -45 });
      const sd = num(s.silenceDuration, "minimum silence duration", { min: 0.1, max: 10, fallback: 0.3 });
      const af = [`silenceremove=start_periods=1:start_duration=${fmtNum(sd)}:start_threshold=${th}dB:stop_periods=-1:stop_duration=${fmtNum(sd)}:stop_threshold=${th}dB`, ...audioFilters(s, ctx, null, { allowFadeOutByDuration: false })];
      const o = out(fmt, s.silenceTest ? "-silence-test" : "-no-silence");
      const pre = s.silenceTest ? ["-t", "30"] : [];
      if (s.silenceTest) notes.push("Test mode: only the first 30 seconds were processed.");
      return { steps: [{ args: [...pre, "-i", input, "-vn", "-af", af.join(","), ...audioCodecArgs(fmt, s), o.fsName], outputs: [o.fsName] }], outputs: [o], notes };
    }

    if (op === "watermark_video" || op === "watermark_preview") {
      if (!ctx.watermark) fail("Choose a watermark image.");
      const pos = { "right-bottom": "W-w-20:H-h-20", "left-bottom": "20:H-h-20", "right-top": "W-w-20:20", "left-top": "20:20", center: "(W-w)/2:(H-h)/2" }[s.wmPosition] || "W-w-20:H-h-20";
      const alpha = num(s.wmOpacity, "watermark opacity", { min: 10, max: 100, fallback: 80 }) / 100;
      let w = Math.round(num(s.wmWidth, "watermark width", { min: 16, max: 1920, fallback: 180 }));
      if (probe.width && w > probe.width) { w = probe.width; notes.push("Watermark width was reduced to the video width."); }
      const graph = `[1:v]scale=${w}:-1,format=rgba,colorchannelmixer=aa=${fmtNum(alpha)}[wm];[0:v][wm]overlay=${pos}:format=auto,${EVEN},format=yuv420p[v]`;
      if (op === "watermark_preview") {
        const t = probe.duration ? Math.min(1, probe.duration / 2) : 0;
        const o = out("jpg", "-watermark-preview", "preview.jpg");
        return { steps: [{ args: ["-ss", fmtNum(t), "-i", input, "-i", ctx.watermark, "-filter_complex", graph, "-map", "[v]", "-frames:v", "1", "-q:v", "3", "-update", "1", o.fsName], outputs: [o.fsName] }], outputs: [o], notes };
      }
      const c = videoCodecArgs(fmt, s, ctx), o = out(fmt, "-watermarked");
      return { steps: [{ args: ["-i", input, "-i", ctx.watermark, "-filter_complex", graph, "-map", "[v]", "-map", "0:a?", ...c.v, ...c.a, ...c.tail, o.fsName], outputs: [o.fsName] }], outputs: [o], notes };
    }

    if (op === "replace_audio") {
      if (!ctx.replacementAudio) fail("Choose a replacement audio file.");
      if (probe.hasVideo === false) fail("This file has no video stream to keep.");
      const vol = num(s.replaceVolume, "replacement audio volume", { min: 0, max: 200, fallback: 100 }) / 100;
      const chain = [`volume=${fmtNum(vol)}`];
      if (vol > 1) chain.push("alimiter=limit=0.97:level=disabled");
      if (s.replaceLength === "video") chain.push("apad");
      const c = videoCodecArgs(fmt, s, ctx), o = out(fmt, "-new-audio");
      notes.push(s.replaceLength === "video" ? "Output length matches the video; the new audio is cut or padded with silence." : "Output length is the shorter of the video and the new audio.");
      return { steps: [{ args: ["-i", input, "-i", ctx.replacementAudio, "-filter_complex", `[1:a:0]${chain.join(",")}[a]`, "-map", "0:v:0", "-map", "[a]", ...c.v, ...c.a, "-shortest", ...c.tail, o.fsName], outputs: [o.fsName] }], outputs: [o], notes };
    }

    if (op === "merge_video") {
      const list = ctx.mergeInputs || [];
      if (list.length < 2) fail("Select at least two videos to merge.");
      list.forEach((m, i) => { if (m.probe && m.probe.hasVideo === false) fail(`Input ${i + 1} has no video stream and cannot be merged.`); });
      let canvasW, canvasH;
      const height = s.resolution === "original" || !s.resolution ? 720 : num(s.resolution, "resolution", { min: 144, max: 4320 });
      if (s.aspect && s.aspect !== "keep") { const r = RATIOS[s.aspect]; canvasH = even(height); canvasW = even(height * r[0] / r[1]); }
      else {
        const p0 = list[0].probe || {};
        const ar = p0.width && p0.height ? p0.width / p0.height : 16 / 9;
        canvasH = even(height); canvasW = even(height * ar);
      }
      const fps = Number(s.frameRate) > 0 ? Number(s.frameRate) : 30;
      const chains = [], args = [];
      list.forEach((m, i) => {
        args.push("-i", m.name);
        chains.push(`[${i}:v:0]scale=${canvasW}:${canvasH}:force_original_aspect_ratio=decrease,pad=${canvasW}:${canvasH}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=${fps},format=yuv420p[v${i}]`);
        if (m.probe && m.probe.hasAudio === false) {
          if (!m.probe.duration) fail(`Input ${i + 1} has no audio and its duration could not be detected, so silence cannot be added.`);
          chains.push(`anullsrc=r=48000:cl=stereo,atrim=duration=${fmtNum(m.probe.duration)}[a${i}]`);
          notes.push(`Input ${i + 1} has no audio; silence was added for its duration.`);
        } else chains.push(`[${i}:a:0]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a${i}]`);
      });
      const graph = chains.join(";") + ";" + list.map((_, i) => `[v${i}][a${i}]`).join("") + `concat=n=${list.length}:v=1:a=1[v][a]`;
      const c = videoCodecArgs(fmt, s, ctx), o = out(fmt, "", `merged.${fmt}`);
      return { steps: [{ args: [...args, "-filter_complex", graph, "-map", "[v]", "-map", "[a]", ...c.v, ...c.a, ...c.tail, o.fsName], outputs: [o.fsName] }], outputs: [o], notes, canvas: { width: canvasW, height: canvasH, fps } };
    }

    if (op === "convert_image") {
      const maxW = s.imageMaxWidth && s.imageMaxWidth !== "original" ? Math.round(num(s.imageMaxWidth, "image width", { min: 16, max: 8000 })) : null;
      const q = num(s.imageQuality, "image quality", { min: 0.3, max: 1, fallback: 0.9 });
      const vf = maxW ? ["-vf", `scale='min(${maxW},iw)':-2`] : [];
      const o = out(fmt);
      const codec = fmt === "jpg" ? ["-q:v", String(Math.max(2, Math.round(31 - q * 29)))] : fmt === "webp" ? ["-c:v", "libwebp", "-quality", String(Math.round(q * 100))] : [];
      return { steps: [{ args: ["-i", input, ...vf, "-frames:v", "1", ...codec, "-update", "1", o.fsName], outputs: [o.fsName] }], outputs: [o], notes };
    }

    /* Generic audio/video pipeline: convert, extract_audio, compress_video, trim, rotate_video, crop_video, mute_video, speed_change */
    const pre = [], post = [];
    let effDur = probe.duration || null;
    if (op === "trim") {
      const start = num(s.trimStart, "trim start time", { min: 0, fallback: 0 });
      const dur = num(s.trimDuration, "trim duration", { min: 0.1 });
      if (probe.duration && start >= probe.duration) fail(`The trim start time is beyond the end of the media (${fmtNum(probe.duration)} s).`);
      pre.push("-ss", fmtNum(start)); post.push("-t", fmtNum(dur));
      effDur = probe.duration ? Math.min(dur, probe.duration - start) : dur;
    }
    const audioOut = AUDIO_FORMATS.includes(fmt);
    const speed = op === "speed_change" ? num(s.speed, "playback speed", { min: 0.5, max: 2, fallback: 1 }) : 1;
    if (speed !== 1 && effDur) effDur = effDur / speed;
    const vf = [];
    if (!audioOut && kind === "video") {
      if (op !== "extract_audio") vf.push(...canvasFilters(s));
      if (op === "crop_video") { const pct = Math.max(20, Math.min(100, num(s.cropPercent, "crop size", { min: 20, max: 100, fallback: 80 }))) / 100; vf.push(`crop=trunc(iw*${pct}/2)*2:trunc(ih*${pct}/2)*2:(iw-ow)/2:(ih-oh)/2`); }
      if (op === "rotate_video") {
        if (s.rotation === "90") vf.push("transpose=1");
        else if (s.rotation === "180") vf.push("hflip", "vflip");
        else if (s.rotation === "270") vf.push("transpose=2");
        if (s.flip === "horizontal") vf.push("hflip");
        if (s.flip === "vertical") vf.push("vflip");
      }
      if (speed !== 1) vf.push(`setpts=${fmtNum(1 / speed)}*PTS`);
      if (Number(s.frameRate) > 0) vf.push(`fps=${Number(s.frameRate)}`);
      vf.push(EVEN);
    }
    const muted = op === "mute_video" || probe.hasAudio === false;
    const af = muted ? [] : [...(speed !== 1 ? [`atempo=${fmtNum(speed)}`] : []), ...audioFilters(s, ctx, effDur)];
    const args = [...pre, "-i", input, ...post];
    let o;
    if (audioOut) {
      if (probe.hasAudio === false) fail("This file has no audio stream to convert or extract.");
      o = out(fmt, op === "extract_audio" ? "-audio" : op === "trim" ? "-trim" : "");
      args.push("-vn", "-map", "0:a:0");
      if (af.length) args.push("-af", af.join(","));
      args.push(...audioCodecArgs(fmt, s), o.fsName);
    } else {
      const c = videoCodecArgs(fmt, s, ctx);
      o = out(fmt, { compress_video: "-compressed", trim: "-trim", rotate_video: "-rotated", crop_video: "-cropped", mute_video: "-muted", speed_change: `-${fmtNum(speed)}x` }[op] || "");
      args.push("-map", "0:v:0");
      if (muted) args.push("-an"); else args.push("-map", "0:a:0?");
      if (vf.length) args.push("-vf", vf.join(","));
      if (af.length) args.push("-af", af.join(","));
      args.push(...c.v, ...(muted ? [] : c.a), ...c.tail, o.fsName);
    }
    return { steps: [{ args, outputs: [o.fsName] }], outputs: [o], notes };
  }

  const api = Object.freeze({ buildJob, parseProbeLog, parseTime, parseTimestamps, CommandError, MAX_THUMBNAILS });
  root.TechminMediaCommands = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
