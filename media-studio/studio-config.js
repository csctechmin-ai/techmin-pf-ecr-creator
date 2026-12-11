/*
 * TECHMIN MEDIA STUDIO — deployment configuration (no secrets belong here).
 *
 * coreSources: where the FFmpeg WebAssembly core (ffmpeg-core.js + ffmpeg-core.wasm)
 *   is fetched from, tried in order. The default is the pinned jsDelivr package,
 *   then an optional self-hosted copy in ./vendor/core/ (see docs/DEPLOYMENT-GUIDE.md
 *   and tools/fetch-ffmpeg-core.sh). A missing self-hosted copy is simply skipped.
 * coreSha256: the downloaded core is rejected unless its SHA-256 matches these
 *   values (pinned from the npm package @ffmpeg/core@0.12.6). Change only together
 *   with a reviewed version upgrade.
 * limits: application safeguards. They are not guarantees of available memory.
 */
window.TECHMIN_MEDIA_CONFIG = {
  coreSources: [
    { label: "jsDelivr CDN (@ffmpeg/core 0.12.6)", url: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm" },
    { label: "self-hosted copy", url: "./vendor/core" }
  ],
  coreSha256: {
    js: "c972f5abeafcd5f3949e54edfbdc74a9badb27025809feb1945d468ffbcfb7f1",
    wasm: "2390efa7fb66e7e42dbae15427571a5ffc96b829480904c30f471f0a78967f61"
  },
  engineLoadTimeoutMs: 180000,
  limits: {
    maxFileMB: 150,
    maxBatchMB: 250,
    maxFiles: 20,
    maxOutputMB: 500,
    largeFileWarnMB: 75,
    maxImageMB: 40,
    maxWatermarkMB: 10
  }
};
