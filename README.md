# SarkariFileKit — Every File. Every Form. Ready.

**Live App:** [https://sarkarifilekit.vercel.app](https://sarkarifilekit.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16.5-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Privacy](https://img.shields.io/badge/Processing-100%25_Client--Side-059669)

**100% Private — Files stay on your device. Zero server uploads.**

SarkariFileKit is a static, browser-local document preparation toolkit built for Indian competitive exam applicants and cyber cafés. Resize passport photos, whiten scanned signatures, unlock e-Aadhaar PDFs, compress certificates to exact KB limits, and bundle verified exam upload packs—all directly inside your browser.

---

## Why SarkariFileKit?

Indian recruitment and entrance portals—including **UPSC, SSC, NTA (NEET / JEE / CUET), IBPS, GATE, and RRB**—enforce strict upload validation and frequently reject candidate submissions for:

- **Exact pixel or physical dimensions** (`200×230 px`, `140×60 px`, `4.0×2.0 cm`, `50×20 mm`)
- **Tight KB windows** (such as `10–20 KB` for SSC/IBPS signatures or `30–49 KB` for RRB signatures)
- **Yellow or grey notebook shadows** behind phone-captured signatures
- **Missing Name & Date of Photograph (DOP) bottom strips** on UPSC/NEET photographs
- **Password-protected PDFs** (such as e-Aadhaar and DigiLocker certificates) or oversized scanned PDFs

SarkariFileKit solves all of these in seconds **with zero server uploads**. Photos, signatures, Aadhaar passwords, and certificates never leave the user's device.

---

## Key Features & Tools

- **1-Click Exam Pack Builder (`/exams/[slug]`)**
  - Interactive per-document checklist with mobile camera capture, `react-easy-crop` framing, auto signature whitening, optional Name & DOP strip inputs, and live `PASS` / `ADJUST` validation badges.
  - Sticky action bar with **Download Verified Exam Pack (.ZIP)** (bundles exact official filenames + `verification-summary.txt` via `jszip`), **Reset & Next Candidate** (for cyber cafés), and **Share on WhatsApp**.
- **Exact-KB Photo Resizer & Name/DOP Studio (`/tools/photo-resizer`)**
  - Quick presets (`20 KB`, `50 KB`, `100 KB`, `200 KB`, `Passport 3.5×4.5 cm`) plus Custom Mode (`px` / `cm` / `mm`, `100 / 200 / 300 DPI`, custom `minKB` & `maxKB`, `JPG / PNG / WebP`).
  - Uses `pica` Lanczos3 resampling and an 8-step binary search over JPEG/WebP quality (`0.05`–`0.95`) without ever padding fake bytes.
  - Automatic bottom 18% `#FFFFFF` Name & `DOP:` strip with dynamically scaled bold typography.
- **Signature Paper Whitener & Cropper (`/tools/signature-resizer`)**
  - Luminance-based background removal (`0.299R + 0.587G + 0.114B`) with a live threshold slider (`120`–`220`) and contrast curve that darkens ink strokes cleanly while preserving anti-aliased edges.
- **Client-Side PDF Toolkit (`/tools/pdf-tools`)**
  - **Compress PDF to Target KB**: Renders pages via `pdfjs-dist` and steps down DPI (`150 → 110 → 85`) and JPEG quality (`0.75 → 0.55 → 0.38`) into a rebuilt `pdf-lib` PDF.
  - **Images to PDF**: Combine JPG, PNG, or WebP images with up/down reordering and `A4` or `Original` page sizing.
  - **Merge PDFs**: Sequentially combine multiple PDFs with up/down reordering.
  - **Unlock e-Aadhaar / Protected PDF**: Decrypts password-protected PDFs locally at `2.0×` scale into a fresh unencrypted PDF ready for government portals.

---

## Supported 2026 Exam Presets

| Exam | Slug | Key Document Specifications (2026) | Live Photo Notice |
| :--- | :--- | :--- | :--- |
| **UPSC CSE 2026** | `upsc-cse` | Photo `20–300 KB` (`550×700 px`, Name & DOP strip), Signature `20–300 KB`, Photo ID PDF `50–300 KB` | Yes |
| **SSC CGL 2026** | `ssc-cgl` | Signature `10–20 KB` (`4.0×2.0 cm` / `315×157 px`, black ink) | Yes (Webcam Capture) |
| **NEET UG 2026** | `neet-ug` | Passport `10–200 KB` + 4×6 Postcard `10–200 KB` (Name & DOP), Signature `10–100 KB`, 10-Fingers/Thumb `10–200 KB`, Category/PwBD PDF `50–300 KB` | No |
| **JEE Main 2026** | `jee-main` | Photo `10–300 KB` (`413×531 px`), Signature `10–50 KB` (`350×150 px`), Category/PwD PDF `50–300 KB` | No |
| **IBPS PO / Clerk 2026** | `ibps-po` | Photo `20–50 KB` (`200×230 px`), Signature `10–20 KB` (`140×60 px`), Left Thumb `20–50 KB` (`240×240 px`), Handwritten Declaration `50–100 KB` (`800×400 px`) | No |
| **GATE 2026** | `gate` | Photo `5–600 KB` (`480×640 px`), Signature `5–300 KB` (`560×160 px`), Category/PwD PDF `10–600 KB` | No |
| **CUET UG 2026** | `cuet-ug` | Photo `10–200 KB` (`413×531 px`), Signature `10–50 KB` (`350×150 px`), Category PDF `50–300 KB` | No |
| **RRB NTPC / Group D 2026** | `rrb-ntpc` | Signature `30–49 KB` (`50×20 mm` / `394×157 px`, no block letters), SC/ST Certificate PDF up to `500 KB` | Yes (Webcam Capture) |

---

## Architecture & Tech Stack

SarkariFileKit compiles as a **100% static Next.js export** (`output: "export"`, `images: { unoptimized: true }`) with zero backend API routes:

- **Framework:** Next.js `16.5` (App Router, Static Site Generation + `generateStaticParams`), React `19`, TypeScript `5`
- **Styling & UI:** Tailwind CSS `4` with custom modular client/server React components and `react-easy-crop`
- **Image Processing:** HTML5 Canvas + `pica` (`Lanczos3` filter) + custom luminance signature cleaner
- **PDF Processing:** `pdf-lib` + `pdfjs-dist` (configured with CDN worker for static export)
- **Bundling & Validation:** `jszip` for client-side `.zip` generation, `zod` for typed exam preset validation
- **SEO & Indexing:** Per-route `generateMetadata`, canonical URLs, OpenGraph tags, `WebApplication` & `FAQPage` JSON-LD, static `sitemap.xml` & `robots.txt`

### `src/` Directory Tree

```text
src/
├── app/
│   ├── disclaimer/page.tsx             # Non-affiliation & candidate disclaimer
│   ├── exam-pack-builder/page.tsx      # Exam Pack Builder preset selector
│   ├── exams/
│   │   ├── [slug]/page.tsx             # SSG 1-Click Exam Pack Builder (8 exam slugs)
│   │   └── page.tsx                    # 2026 Exams Directory
│   ├── pdf-tools/page.tsx              # Alias route -> PdfToolkitClient
│   ├── photo-resizer/page.tsx          # Alias route -> ImageStudioClient (photo)
│   ├── privacy/page.tsx                # 100% browser-local privacy policy
│   ├── signature-cleaner/page.tsx      # Alias route -> ImageStudioClient (signature)
│   ├── tools/
│   │   ├── pdf-tools/page.tsx          # Compress, Images-to-PDF, Merge & Unlock PDF
│   │   ├── photo-resizer/page.tsx      # Photo Resizer & Name/DOP Studio + guide
│   │   └── signature-resizer/page.tsx  # Signature Whitener & Resizer + guide
│   ├── globals.css
│   ├── layout.tsx                      # Root layout, GSC verification, navbar, trust banner & footer
│   ├── page.tsx                        # Homepage with quick-selector, tools, 3-step explainer & FAQ
│   ├── robots.ts                       # Static robots.txt generator
│   └── sitemap.ts                      # Static sitemap.xml generator
├── components/
│   ├── ExamPackBuilderClient.tsx       # Checklist cards, cropper, validation & JSZip pack export
│   ├── Footer.tsx                      # Links + mandatory non-affiliation notice
│   ├── ImageCropper.tsx                # Reusable react-easy-crop wrapper
│   ├── ImageStudioClient.tsx           # Quick presets, custom px/cm/mm/DPI & before/after preview
│   ├── JsonLd.tsx                      # Structured data script injector
│   ├── Navbar.tsx                      # Sticky mobile-first navigation header
│   ├── PdfToolkitClient.tsx            # 4-tab browser-local PDF toolkit
│   ├── TrustBanner.tsx                 # Prominent zero-upload trust banner
│   └── ValidationBadge.tsx             # Emerald PASS / Amber ADJUST readout
├── data/
│   ├── exams.ts                        # Zod-validated 2026 exam preset database
│   └── schema.ts                       # ExamPresetSchema & ExamDocumentSchema
└── lib/
    ├── image-engine.ts                 # Unit conversion, Pica Lanczos3, Name/DOP strip & KB search
    ├── pdf-engine.ts                   # imagesToPdf, mergePdfs, compressPdfToTargetKB & unlockPdf
    ├── seo.ts                          # Canonical & OpenGraph metadata builder
    └── signature-cleaner.ts            # Luminance thresholding & ink contrast curve
```

---

## Local Development & Deployment

### Run Locally

```bash
git clone https://github.com/Sutirthdubey20005/sarkarifilekit.git
cd sarkarifilekit
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Static Production Build

```bash
npm run lint
npm run build
```

`next build` outputs the static site to the `out/` directory.

### Deploying to Vercel

1. Import `Sutirthdubey20005/sarkarifilekit` into [Vercel](https://vercel.com/).
2. Keep the default **Next.js** framework preset (or serve the static `out/` output generated by `npm run build`).
3. Every push to `main` triggers an automatic production build and deployment to `https://sarkarifilekit.vercel.app`.

*(A `wrangler.jsonc` configuration targeting `./out` is also included for Cloudflare Workers Static Assets deployments.)*

---

## Disclaimer

**SarkariFileKit is an independent student utility tool and is not affiliated with UPSC, SSC, NTA, IBPS, or any Government of India body.** Always verify the latest official exam notification and portal preview rules before submitting your application.
