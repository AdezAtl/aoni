# Aoni Ltd website

React + TypeScript + Vite. The site has two parts:

| URL | What it is | Entry |
| --- | --- | --- |
| `/` | Main Aoni Ltd site | `index.html` → `src/main.tsx` → `src/App.tsx` |
| `/security/drones/` | Aoni Security Systems sub-site (drones, 3D models) | `security/drones/index.html` → `src/security/drones-main.tsx` |
| `/security/drones/dossier/` | Dossier and demo request form | `security/drones/dossier/index.html` → `src/security/dossier-main.tsx` |
| `/security/` | Redirects to `/security/drones/` | `security/index.html` |

Each page is a real HTML file (a Vite multi-page build, see `vite.config.ts`), so the URLs work on any static host without rewrite rules.

## Run it

```bash
npm install      # first time, and after pulling (adds three.js)
npm run dev      # http://localhost:5173 , and /security/drones/
npm run build    # outputs dist/
npm run preview  # serve dist/ locally
```

## Where things live

- `src/index.css`: design tokens (colours, type, pills, tiles, forms) shared by every page.
- `src/components/`: main-site sections, each with its own CSS. `Navbar` and `Footer` are shared with the sub-site.
- `src/security/`: the drone sub-site. `ModelViewer.tsx` shows a still render, then loads three.js and the model only when it scrolls into view.
- `src/security/parts.ts`: the text and matching picture for each step of the part-by-part tours (`PartsTour.tsx`).
- `public/models/*.glb`: the two drone models, meshopt-compressed.
- `src/lib/contact.ts`: email, phone, WhatsApp, JUT link and page URLs in one place.

## Style

Dark, industrial look (code-style mono labels, frosted glass, square tile buttons in Aoni orange) with clean SaaS layouts. Fonts: Plus Jakarta Sans and Geist Mono. Shared pieces (tile buttons, labels, chips, form fields) are in `src/index.css`.

## Contact and forms

The homepage contact section links straight to email and WhatsApp. The dossier form opens the visitor's email app with the request filled in, addressed to hello@aoniltd.com (`src/components/MailtoForm.tsx`). To store submissions instead, swap `handleSubmit` for a call to a form service or your own API.

`src/components/Jut.*` and `src/components/Team.*` are no longer used and can be deleted.

## Public vs private drone information

The public sub-site shows an overview and headline figures labelled as design targets. The full technical dossier, fleet concept and unit economics are not published; they're shared by email after a request.
