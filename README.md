# C.SPARK | DATA SCAN

A privacy-first, browser-based image metadata viewer. The selected image files are processed locally in the browser; they are not uploaded to an application server.

## Run locally

Because the app uses JavaScript ES modules, open it through a local web server rather than `file://`.

### Python
```bash
python -m http.server 8000
```
Then visit http://localhost:8000

### Node.js
```bash
npx serve .
```

## Deploy
Upload `index.html`, `styles.css`, and `app.js` to any static hosting provider (GitHub Pages, Cloudflare Pages, Netlify, etc.). No backend or database is required.

## Features
- Multi-image selection and drag & drop
- Local metadata reading with ExifReader
- EXIF/GPS and other tags when supported by the file/library
- Arabic and English interface
- Preview and per-field copy
- JSON and TXT exports; browser print dialog for PDF
- Optional direct image URL fetch (requires CORS permission from remote host)

## Privacy and limitations
- Local file analysis runs in the browser. No application upload endpoint exists.
- The ExifReader library is loaded from jsDelivr CDN. The browser downloads the library code; selected images are not sent to jsDelivr.
- Direct URL mode contacts the remote image host and reveals the visitor's IP to that host. The remote server must allow cross-origin requests (CORS) for metadata extraction.
- The app clears in-memory state on page reload/page exit. Browsers and operating systems control low-level memory cleanup; absolute forensic erasure cannot be guaranteed.
- This is not the full ExifTool engine. It reads metadata supported by ExifReader. Some RAW, HEIC/HEIF, MakerNotes, proprietary blocks, embedded thumbnails, and uncommon formats may be partially supported or unsupported.
- No GPS location is inferred if coordinates are absent.
- PDF export uses the browser's Print > Save as PDF function.

## Suggested production hardening
For a production release, self-host and pin the metadata library, add Subresource Integrity where applicable, test representative files from each supported format, and perform a network audit to verify no image data leaves the device.
