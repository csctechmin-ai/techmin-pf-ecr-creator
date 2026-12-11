# Vendored third-party files

Copied unmodified from the npm registry so that the FFmpeg worker is served from this site
(browsers refuse to start Worker scripts from another origin).

| Folder | Package | Version | License |
|---|---|---|---|
| `ffmpeg/` | `@ffmpeg/ffmpeg` (dist/esm) | 0.12.10 | MIT |
| `util/` | `@ffmpeg/util` (dist/esm) | 0.12.2 | MIT |
| `jszip/` | `jszip` (dist/jszip.min.js) | 3.10.1 | MIT or GPL-3.0-or-later (dual; used under MIT) |
| `core/` (optional, not shipped) | `@ffmpeg/core` (dist/esm) | 0.12.6 | wrapper MIT; the compiled FFmpeg is **GPL-2.0-or-later** (built with `--enable-gpl`, libx264, libx265) |

`MANIFEST.sha256` lists the SHA-256 of every vendored file; `tests/test_static.cjs` verifies it.
To self-host the core see `tools/fetch-ffmpeg-core.sh` and `docs/DEPLOYMENT-GUIDE.md`.
