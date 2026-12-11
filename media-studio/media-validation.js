/*
 * TECHMIN MEDIA STUDIO — browser-side file validation, operation compatibility
 * and filename sanitisation. Pure functions: no network, no storage, no DOM.
 * Loaded as a classic script (window.TechminMediaValidation) and by Node tests.
 *
 * These checks are a usability and consistency screen. They are NOT antivirus
 * scanning and NOT a security boundary: FFmpeg / the browser remain the final
 * decoders and may still reject a file.
 */
(() => {
  "use strict";
  const root = typeof window !== "undefined" ? window : globalThis;

  const AUDIO = new Set(["mp3", "wav", "m4a", "aac", "flac", "ogg", "oga", "opus", "aif", "aiff", "weba"]);
  const VIDEO = new Set(["mp4", "m4v", "mov", "webm", "mkv", "avi", "mpeg", "mpg", "3gp", "ogv"]);
  const IMAGE = new Set(["jpg", "jpeg", "png", "webp", "gif", "bmp"]);

  const AUDIO_OUT = ["mp3", "wav", "m4a", "flac", "ogg"];
  const VIDEO_OUT = ["mp4", "webm"];
  const IMAGE_OUT = ["jpg", "png", "webp"];

  /* Which input kinds and output formats each operation accepts. */
  const OPERATIONS = Object.freeze({
    convert:         { label: "Convert format",                   inputs: ["audio", "video"], formats: [...VIDEO_OUT, ...AUDIO_OUT] },
    extract_audio:   { label: "Extract audio from video",         inputs: ["video"],          formats: AUDIO_OUT },
    compress_video:  { label: "Compress video",                   inputs: ["video"],          formats: VIDEO_OUT },
    trim:            { label: "Trim media",                       inputs: ["audio", "video"], formats: [...VIDEO_OUT, ...AUDIO_OUT] },
    thumbnail:       { label: "Extract video thumbnails",         inputs: ["video"],          formats: ["jpg", "png"] },
    gif:             { label: "Create GIF from video",            inputs: ["video"],          formats: ["gif"] },
    rotate_video:    { label: "Rotate / flip video",              inputs: ["video"],          formats: VIDEO_OUT },
    crop_video:      { label: "Center crop video",                inputs: ["video"],          formats: VIDEO_OUT },
    mute_video:      { label: "Mute video",                       inputs: ["video"],          formats: VIDEO_OUT },
    speed_change:    { label: "Change playback speed",            inputs: ["video"],          formats: VIDEO_OUT },
    merge_video:     { label: "Merge selected videos",            inputs: ["video"],          formats: VIDEO_OUT },
    watermark_video: { label: "Add image / logo watermark",       inputs: ["video"],          formats: VIDEO_OUT },
    contact_sheet:   { label: "Multiple-thumbnail contact sheet", inputs: ["video"],          formats: ["jpg", "png"] },
    remove_silence:  { label: "Remove silence from audio",        inputs: ["audio"],          formats: AUDIO_OUT },
    replace_audio:   { label: "Replace video audio track",        inputs: ["video"],          formats: VIDEO_OUT },
    convert_image:   { label: "Convert image",                    inputs: ["image"],          formats: IMAGE_OUT }
  });

  const MIME = Object.freeze({
    mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", flac: "audio/flac", ogg: "audio/ogg",
    mp4: "video/mp4", webm: "video/webm", gif: "image/gif", jpg: "image/jpeg", png: "image/png", webp: "image/webp"
  });

  function ascii(bytes, start, length) { return String.fromCharCode(...bytes.slice(start, start + length)); }
  const isoBox = b => ["ftyp", "moov", "mdat", "free", "skip", "wide", "pnot"].includes(ascii(b, 4, 4));
  const ebml = b => b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3;
  const signatures = {
    mp3: b => ascii(b, 0, 3) === "ID3" || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0),
    wav: b => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WAVE",
    m4a: b => ascii(b, 4, 4) === "ftyp",
    mp4: isoBox, m4v: isoBox, mov: isoBox, "3gp": b => ascii(b, 4, 4) === "ftyp",
    webm: ebml, mkv: ebml, weba: ebml,
    flac: b => ascii(b, 0, 4) === "fLaC" || ascii(b, 0, 3) === "ID3",
    ogg: b => ascii(b, 0, 4) === "OggS", oga: b => ascii(b, 0, 4) === "OggS",
    opus: b => ascii(b, 0, 4) === "OggS", ogv: b => ascii(b, 0, 4) === "OggS",
    aac: b => ascii(b, 0, 3) === "ID3" || (b[0] === 0xff && (b[1] & 0xf6) === 0xf0),
    avi: b => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "AVI ",
    aif: b => ascii(b, 0, 4) === "FORM" && ["AIFF", "AIFC"].includes(ascii(b, 8, 4)),
    aiff: b => ascii(b, 0, 4) === "FORM" && ["AIFF", "AIFC"].includes(ascii(b, 8, 4)),
    mpeg: b => b[0] === 0 && b[1] === 0 && b[2] === 1 && (b[3] === 0xba || b[3] === 0xb3),
    mpg: b => b[0] === 0 && b[1] === 0 && b[2] === 1 && (b[3] === 0xba || b[3] === 0xb3),
    jpg: b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
    jpeg: b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
    png: b => b[0] === 0x89 && ascii(b, 1, 3) === "PNG",
    webp: b => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP",
    gif: b => ["GIF87a", "GIF89a"].includes(ascii(b, 0, 6)),
    bmp: b => ascii(b, 0, 2) === "BM"
  };

  function extension(file) {
    const name = String((file && file.name) || "");
    if (!name.includes(".")) return "";
    return (name.split(".").pop() || "").toLowerCase();
  }
  /* Extension that is safe to use inside the FFmpeg virtual filesystem. */
  function safeExtension(file) {
    const ext = extension(file);
    return /^[a-z0-9]{1,5}$/.test(ext) ? ext : "bin";
  }
  function kind(file) {
    const ext = extension(file);
    if (AUDIO.has(ext)) return "audio";
    if (VIDEO.has(ext)) return "video";
    if (IMAGE.has(ext)) return "image";
    const type = String((file && file.type) || "");
    if (/^audio\//i.test(type)) return "audio";
    if (/^video\//i.test(type)) return "video";
    if (/^image\/(jpeg|png|webp|gif|bmp)$/i.test(type)) return "image";
    return "unknown";
  }

  async function validateFile(file) {
    if (!file || typeof file.size !== "number") throw new Error("The selected item is not a valid file.");
    if (file.size === 0) throw new Error("The selected file is empty.");
    const ext = extension(file), k = kind(file);
    if (k === "unknown") throw new Error("Unsupported file type. Select an audio, video or image file.");
    if (signatures[ext]) {
      const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
      if (head.length < 4) throw new Error("The file is too small to be valid media, or it is damaged.");
      if (!signatures[ext](head)) throw new Error("The file extension does not match its contents, or the file is damaged.");
    }
    return { kind: k, extension: ext, safeExtension: safeExtension(file) };
  }

  function formatsFor(operation) { return (OPERATIONS[operation] || { formats: [] }).formats.slice(); }

  /* Returns "" when allowed, otherwise a plain-language reason. */
  function validateOperation(fileKind, operation, outputFormat) {
    const spec = OPERATIONS[operation];
    if (!spec) return "Unknown task. Choose a task from the list.";
    if (!spec.inputs.includes(fileKind)) {
      const need = spec.inputs.length === 1 ? `a ${spec.inputs[0]}` : `an ${spec.inputs.join(" or ")}`;
      return `${spec.label} requires ${need} file; this file is ${fileKind === "unknown" ? "not a supported type" : `an ${fileKind} file`}.`;
    }
    if (!spec.formats.includes(outputFormat)) return `${String(outputFormat).toUpperCase()} is not available for "${spec.label}". Choose one of: ${spec.formats.map(x => x.toUpperCase()).join(", ")}.`;
    if (fileKind === "audio" && VIDEO_OUT.includes(outputFormat)) return "Choose an audio output format for an audio-only input.";
    return "";
  }

  const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;
  /*
   * Sanitise a user-visible filename (download name / ZIP entry). Removes path
   * separators, reserved and control characters, bidirectional-override
   * characters, leading dots, trailing dots/spaces and Windows device names.
   */
  function sanitizeFilename(value, fallback = "media-output", maxLength = 120) {
    let s = String(value == null ? "" : value).normalize("NFC");
    s = s.replace(/[\u0000-\u001f\u007f-\u009f]/g, "")
         .replace(/[​-‏‪-‮⁦-⁩﻿]/g, "")
         .replace(/[\\/:*?"<>|]/g, "_")
         .replace(/\s+/g, " ")
         .trim()
         .replace(/^\.+/, "")
         .replace(/[. ]+$/, "");
    if (WINDOWS_RESERVED.test(s)) s = "_" + s;
    if (s.length > maxLength) {
      const ext = (s.match(/\.[a-z0-9]{1,5}$/i) || [""])[0];
      s = s.slice(0, maxLength - ext.length).replace(/[. ]+$/, "") + ext;
    }
    return s || fallback;
  }
  /* Sanitise a prefix/suffix fragment (no extension handling). */
  function sanitizeFragment(value, maxLength = 30) {
    return sanitizeFilename(value, "", maxLength).replace(/\./g, "_");
  }
  /* Ensure unique names (case-insensitive) e.g. for ZIP entries. */
  function uniqueNames(names) {
    const used = new Set();
    return names.map(n => {
      let name = sanitizeFilename(n), base = name.replace(/(\.[^.]+)$/, ""), ext = (name.match(/(\.[^.]+)$/) || [""])[0], i = 1;
      while (used.has(name.toLowerCase())) name = `${base} (${i++})${ext}`;
      used.add(name.toLowerCase());
      return name;
    });
  }

  const api = Object.freeze({
    validateFile, validateOperation, kind, extension, safeExtension, formatsFor,
    sanitizeFilename, sanitizeFragment, uniqueNames,
    OPERATIONS, MIME, AUDIO_OUT, VIDEO_OUT, IMAGE_OUT
  });
  root.TechminMediaValidation = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
