# Pragash Foundation website: complete documentation

Website of **Pragash Ecological Greenway Foundation**, Bettiah, West Champaran, Bihar.
Live domain: **https://pragashfoundation.org**

This file covers everything about the site: how to run it, how it is organised, how to change the content, how the forms work, SEO, security, deployment and day-to-day maintenance. `README.md` is the short version.

---

## Contents

1. [Overview](#1-overview)
2. [Quick start](#2-quick-start)
3. [Commands](#3-commands)
4. [Project structure](#4-project-structure)
5. [Pages and routes](#5-pages-and-routes)
6. [Editing content](#6-editing-content)
7. [Images](#7-images)
8. [Design system](#8-design-system)
9. [Forms and Google Sheets](#9-forms-and-google-sheets)
10. [SEO](#10-seo)
11. [Security](#11-security)
12. [Deployment](#12-deployment)
13. [Environment variables](#13-environment-variables)
14. [Maintenance](#14-maintenance)
15. [Troubleshooting](#15-troubleshooting)
16. [Still to confirm with the foundation](#16-still-to-confirm-with-the-foundation)
17. [History and decisions](#17-history-and-decisions)

---

## 1. Overview

| | |
|---|---|
| **What it is** | The foundation's public website: who they are, their programmes (tree plantations in memory of India's freedom fighters, environment workshops), how to donate, volunteer or get in touch. |
| **Framework** | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| **Styling** | Tailwind CSS 4 (through the `@tailwindcss/turbopack` loader, not PostCSS) |
| **Package manager / runner** | **bun** (never npm or npx) |
| **Hosting** | Vercel |
| **Form submissions** | Saved to a private Google Sheet, with donation screenshots in a private Google Drive folder. Nothing is emailed. |
| **Content** | JSON and Markdown files in `content/`, edited by hand. There is no database and no admin panel. |
| **Rendering** | Every page is generated as static HTML at build time. Only `/api/forms` runs on each request. |

The site replaces an old WordPress/Elementor site that had been **hacked** (spam posts and an injected script). Nothing from the old site's raw HTML was reused; see [section 17](#17-history-and-decisions).

---

## 2. Quick start

**Requirements:** bun 1.4 or newer, and Node.js 20.9 or newer (developed on Node 24).

```bash
bun install          # install dependencies
bun run dev          # start the dev server at http://localhost:3000
```

To open the dev server from a phone on the same Wi-Fi, start it with `bun run dev -H 0.0.0.0` and visit `http://<computer's-LAN-IP>:3000`. That IP must be listed in `allowedDevOrigins` in `next.config.ts` (currently `192.168.1.51`). Without it the page loads with no JavaScript, and the mobile menu won't open.

The forms work without any setup in development: submissions are printed in the terminal instead of being saved. See [section 9](#9-forms-and-google-sheets) to connect Google Sheets.

---

## 3. Commands

| Command | What it does |
|---|---|
| `bun run dev` | Development server with hot reload |
| `bun run build` | Production build: content safety check, then image size recording, then `next build` |
| `bun run start` | Serve the production build locally (run `build` first) |
| `bun run typecheck` | TypeScript check (`tsc --noEmit`) |
| `bun run check:content` | Only the content safety check (blocks scripts, spam and placeholder text in `content/`) |
| `bun run images` | Re-record the width and height of every image in `public/images/` |
| `bun run og` | Regenerate the 1200×630 social share images in `public/og/` |
| `bun run google:setup` | One-time Google Sheets + Drive setup for the forms |
| `bun audit` | Check dependencies for known vulnerabilities |
| `bun add <pkg>` / `bun remove <pkg>` | Add or remove a dependency |

---

## 4. Project structure

```
pragash/
├── app/                        Pages, layout, API routes (Next.js App Router)
│   ├── layout.tsx              Root layout: fonts, metadata, structured data, header, footer
│   ├── globals.css             Design tokens and shared CSS classes
│   ├── page.tsx                Home page
│   ├── about-us/page.tsx
│   ├── donate/page.tsx
│   ├── volunteer/page.tsx
│   ├── events/page.tsx
│   ├── gallery/page.tsx
│   ├── blog/page.tsx           Blog list
│   ├── blog/[slug]/page.tsx    One blog post (built for every file in content/posts)
│   ├── contact/page.tsx
│   ├── faq/page.tsx
│   ├── privacy-policy/page.tsx
│   ├── not-found.tsx           404 page
│   ├── api/forms/route.ts      Receives form submissions, validates, saves to Google
│   ├── api/gone/route.ts       "410 Gone" page for old spam/shop URLs
│   ├── sitemap.ts              /sitemap.xml
│   ├── robots.ts               /robots.txt
│   ├── manifest.ts             /manifest.webmanifest
│   ├── icon.png                Browser tab icon (256px)
│   └── apple-icon.png          iPhone home-screen icon (180px)
│
├── components/                 Shared UI pieces, used across pages
│   ├── layout/                 The frame around every page
│   │   ├── AnnouncementBar.tsx Thin dark strip above the header (80G message)
│   │   ├── SiteHeader.tsx      Logo + navigation bar (sticky, solid white)
│   │   ├── SiteNav.tsx         Desktop menu with dropdown; mobile full-screen menu
│   │   └── SiteFooter.tsx      Dark footer: links, contact, social icons
│   ├── ui/                     Small building blocks
│   │   ├── PageHero.tsx        Dark banner at the top of inner pages (+ breadcrumb data)
│   │   ├── SectionHeading.tsx  Section label + title + optional intro/action
│   │   ├── CtaBand.tsx         Green call-to-action box at the end of inner pages
│   │   ├── Photo.tsx           next/image wrapper that looks up image sizes
│   │   ├── CopyButton.tsx      "Copy" button for account number and IFSC
│   │   ├── SocialIcon.tsx      Facebook / Instagram / YouTube / WhatsApp icons
│   │   └── JsonLd.tsx          Writes structured data (schema.org) safely
│   └── GalleryGrid.tsx         Photo grid with full-screen viewer (lightbox)
│
├── features/
│   └── forms/                  Everything for the Contact, Volunteer and Donate forms
│       ├── SiteForm.tsx        The form component (browser)
│       ├── schema.ts           Form fields, validation rules, Google Sheet column layout
│       ├── shrink-image.ts     Shrinks large photos in the browser before upload
│       └── google.ts           Google Sheets + Drive client (server only)
│
├── lib/                        Site-wide helpers
│   ├── content.ts              Loads everything in content/; helpers for posts, pages, images
│   ├── markdown.ts             Safe Markdown to HTML (raw HTML is escaped)
│   └── seo.ts                  Page metadata, canonical URLs, breadcrumb data
│
├── content/                    ALL site text and data (see section 6)
├── public/                     Files served as-is (see section 7)
│   ├── images/                 Photos, icons, certificates (PDF), QR code
│   └── og/                     Generated social share images
│
├── scripts/
│   ├── check-content.ts        Build step: fails if content contains scripts, spam or lorem ipsum
│   ├── image-dims.ts           Build step: records image sizes into content/image-dims.json
│   ├── og-images.ts            Makes the 1200×630 share images
│   └── google-setup.ts         One-time Google sign-in; creates the sheet and folder
│
├── .claude/skills/bespoke-web-design/SKILL.md   Design rules for AI-assisted UI work (local only, git-ignored)
├── CLAUDE.md                   Project rules for Claude Code (local only, git-ignored)
├── AGENTS.md                   Written by `next dev` automatically; leave it (git-ignored)
├── README.md                   Short overview
├── DOCUMENTATION.md            This file
├── .env.example                Template for environment variables
├── next.config.ts              Redirects, security headers, image settings
├── package.json / bun.lock     Dependencies and scripts
└── tsconfig.json               TypeScript settings (`@/` = project root)
```

Not committed (see `.gitignore`): `node_modules/`, `.next/` (build output), `.env.local` (secrets), `.vercel/`, `next-env.d.ts`.

---

## 5. Pages and routes

| URL | File | What's on it | Content comes from |
|---|---|---|---|
| `/` | `app/page.tsx` | Photo hero with Hindi headline, numbers card, intro, 4 programme cards, Sanskrit quote, 1857 to 2057 timeline, "three ways to take part", photo strip, latest blog posts, closing call to action | `editorial.json`, `posts/` |
| `/about-us/` | `app/about-us/page.tsx` | Story, mission and vision, trustee's message (Hindi), objectives | `about.json`, `home.json` (about text), `editorial.json` |
| `/donate/` | `app/donate/page.tsx` | Step 1: bank details with copy buttons, UPI QR, cheque. Step 2: receipt request form, certificates | `site.json` (bank), `donate.json`, `editorial.json` |
| `/volunteer/` | `app/volunteer/page.tsx` | Photo, intro, sign-up form | `volunteer.json`, `editorial.json` |
| `/events/` | `app/events/page.tsx` | Programme list with date tiles; "invite us" band | `events.json` |
| `/gallery/` | `app/gallery/page.tsx` | Two photo albums with lightbox; 80G/12AA certificates | `gallery.json` |
| `/blog/` | `app/blog/page.tsx` | Featured post plus grid | `content/posts/*.md` |
| `/blog/<slug>/` | `app/blog/[slug]/page.tsx` | One post plus "more from the campaign" | `content/posts/<slug>.md` |
| `/contact/` | `app/contact/page.tsx` | Address, phones, email, social links, message form, Google Map | `site.json`, `contact.json` |
| `/faq/` | `app/faq/page.tsx` | 13 questions (expandable) | `faq.json` |
| `/privacy-policy/` | `app/privacy-policy/page.tsx` | Privacy policy | `content/pages/privacy-policy.md` |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | `app/sitemap.ts`, `robots.ts`, `manifest.ts` | For search engines and phones | `seo.json`, `gallery.json` |
| `/api/forms/` | `app/api/forms/route.ts` | Form submissions (POST only) | n/a |
| Old WordPress URLs | `next.config.ts` | Permanent redirects, or "410 Gone" for spam/shop pages | `legacy-urls.json` |

**Navigation** (header and mobile menu): Home, About Us, Get Involved (Volunteer, Events, Donate), Gallery, Blog, Contact, plus a "Donate Now" button. It is defined in `content/site.json` under `nav`.

All URLs end with a slash (`/about-us/`), matching the old WordPress site (`trailingSlash: true`).

---

## 6. Editing content

**Rule:** all text lives in `content/`. Components never hard-code copy. To change wording, edit the JSON/Markdown file, not the `.tsx` file.

After editing, run `bun run dev` to check the change, and `bun run build` before deploying. The build **fails** if content contains `<script>`, `<iframe>`, `javascript:`, inline event handlers, base64 URLs, spam words (casino, betting…), lorem ipsum, or names of the old WordPress theme.

### 6.1 What each file holds

| File | Holds |
|---|---|
| `site.json` | Organisation name and short name, website URL, **contact** (address, map search text, mobile, office phone, email), **socials** (Facebook, Instagram, WhatsApp channel, YouTube), **nav** (header menu, CTA button, footer links), **bank** (bank, account name, number, type, IFSC, branch) |
| `editorial.json` | Hand-written page copy. **Home:** `announcement`, `hero`, `stats`, `intro`, `about.plants`, `programmes`, `quote`, `timeline`, `help` (volunteer / donate / partner cards), `trust` (80G/12AA box), `field` (photo strip), `news`, `closing`. **Other:** `footer.line`, `pages.<page>.lead` (the intro line under each inner page title), `about` (story title, photo, caption) |
| `seo.json` | For each page: `path`, search `title`, `description`, and `photo` (source of the share image) |
| `about.json` | `founder` (name, role, photo), `trusteeMessage` (Hindi/Sanskrit lines and paragraphs), `quote`, `mission`, `vision`, `objectives` |
| `home.json` | `about.text`: the long "Inspired by Pragash…" paragraph; the About page shows its first three sentences |
| `donate.json` | `heroImage` (printable donation poster), `cheque` text, `guidelines` (10BE / 80G notes), `certificates` (PDF paths) |
| `volunteer.json` | `lead` (heading) and `text` on the Volunteer page |
| `contact.json` | `text`: the line above the social links |
| `events.json` | List of events: `title`, `month`, `day`, `year` (null for now), `time`, `location`, `description` (null for now) |
| `faq.json` | List of `{ question, answer }` |
| `gallery.json` | `albums` (each: `id`, `title`, `images: [{src, alt}]`) and `certificates` |
| `legacy-urls.json` | `redirects` (old URL to new page) and `gone` (URL patterns that answer 410) |
| `posts/*.md` | Blog posts (see 6.3) |
| `pages/privacy-policy.md` | Privacy policy |
| `image-dims.json` | **Generated; don't edit.** Width/height of every image |

Text in Hindi or Sanskrit must be shown in an element with `lang="hi"` (or `lang="sa"`), so it uses the Devanagari font. The existing components do this for the hero headline, quote and trustee message.

### 6.2 Common edits

**Change the phone number, email or address:** edit `site.json` → `contact`. They update everywhere (header menu, footer, contact page, structured data). Also update the phone number in `seo.json` → `contact.description` and `editorial.json` → `pages.events.lead`, which mention it in text.

**Change bank details:** edit `site.json` → `bank`. If the UPI account changes, replace `public/images/donate/upi-qr-code.png` (keep it square) and the poster `public/images/donate/donate-hero.png`.

**Add an event:** add an object to `events.json`:
```json
{ "title": "Plantation workshop", "month": "Jun", "day": 5, "year": 2027,
  "time": "8:00 am - 12:30 pm", "location": "Bettiah", "description": null }
```

**Add a FAQ:** add `{ "question": "…", "answer": "…" }` to `faq.json`. The FAQ structured data updates automatically.

**Change the home page hero, programmes, timeline, etc.:** edit the matching key in `editorial.json`. Programme cards and photo-strip images must exist in `public/images/`.

**Change a page's intro line:** `editorial.json` → `pages.<about|donate|volunteer|events|gallery|blog|contact|faq>.lead`.

**Change a menu item:** `site.json` → `nav.primary` (header), `nav.cta` (button), `nav.footer` (footer). A new page also needs a folder in `app/`.

**Change what appears in Google results or link previews:** `seo.json` (see [section 10](#10-seo)).

### 6.3 Add a blog post

1. Put the cover image in `public/images/posts/<slug>.jpg` (landscape, at least 1200px wide).
2. Create `content/posts/<slug>.md`:
   ```markdown
   ---
   title: "Planting 500 saplings in Bagaha"
   date: 2027-01-15
   category: news
   cover: images/posts/<slug>.jpg
   excerpt: "One or two sentences shown in the blog list and in search results."
   ---

   The post body in Markdown. **Bold**, *italic*, [links](https://example.org), lists and ## headings work.
   ```
3. Run `bun run og` to create its share image.
4. Run `bun run build`. The post appears at `/blog/<slug>/`, on the blog page, on the home page if it's among the latest three, and in the sitemap.

Raw HTML inside Markdown is shown as text, not run. Links may only be `http(s)`, `mailto:`, `tel:` or relative.

### 6.4 Add gallery photos

1. Copy the images into `public/images/gallery/archive/` or `public/images/gallery/recent/` (JPG, ideally 1600–2560px on the long side).
2. Add entries to the album in `gallery.json`: `{ "src": "images/gallery/recent/new-photo.jpg", "alt": "Students planting a neem sapling at a school in Bettiah" }`.
3. Run `bun run images` (or `bun run build`). Write a real `alt` text describing the photo; if it's left empty, a generic description is used.

---

## 7. Images

- **Where:** `public/images/` (`brand/` emblem, `gallery/archive` 52 photos, `gallery/recent` 40 collages, `posts/` covers, `team/` founder photo, `donate/` QR and poster, `icons/` mission and vision, `certificates/` 80G and 12AA PDFs). `public/og/` holds generated share images.
- **Sizes:** `scripts/image-dims.ts` records every image's width and height in `content/image-dims.json` during the build, so the layout doesn't jump while photos load. If a page uses an image that has no recorded size, the build stops with "No dimensions recorded for …". Run `bun run images` after adding images.
- **Optimisation:** photos are served through `next/image` as AVIF/WebP at the right width for each screen. Allowed qualities are 70 and 80 (`next.config.ts`). Images from other websites are not allowed.
- **Share images:** `bun run og` crops the photo named in `seo.json` (and each post cover) to 1200×630, centred on the most interesting part of the photo.
- **Alt text:** every `<img>` has an `alt`. Decorative images use `alt=""`.

---

## 8. Design system

The look: white pages with sage-tinted alternate sections, deep green for dark bands and the footer, and saffron/orange as the single accent colour. The palette comes from the tricolour behind "Plant, Planet, Patriotism". Headings are set in a serif, body text in a clean sans-serif, and Hindi in a Devanagari serif.

### 8.1 Colour tokens (`app/globals.css`, `@theme`)

Use the token classes (`bg-forest`, `text-accent-ink`…), never raw hex values in components.

| Token | Value | Use |
|---|---|---|
| `surface` | `#ffffff` | Page background |
| `sage` | `#f3f6f1` | Alternate section background, soft boxes |
| `ink` | `#16301f` | Headings, announcement bar, footer, dark bands |
| `body` | `#3a4a3f` | Running text |
| `forest` | `#1f4a2e` | Brand green bands (quote, mission, CTA band) |
| `accent` | `#f59a23` | Saffron: **fills only** (buttons, dots, bars) |
| `accent-ink` | `#a35800` | Saffron for **text** on light backgrounds (passes contrast) |
| `muted` | body mixed with white | Secondary text |
| `line` / `line-strong` | ink mixed with white | Hairlines, borders |
| `accent-soft` | 12% saffron | Icon circles, highlight boxes |
| `on-dark` | `#eef3ec` | Text on dark backgrounds |

All text/background pairs meet WCAG AA contrast.

### 8.2 Fonts (loaded in `app/layout.tsx` with `next/font`)

| Role | Font | CSS variable / class |
|---|---|---|
| Headings | Fraunces | `--font-display` / `font-display` |
| Body, buttons, labels | Plus Jakarta Sans | `--font-sans` (default) |
| Hindi and Sanskrit | Tiro Devanagari Hindi | applied automatically to `[lang="hi"]`, `[lang="sa"]` |

### 8.3 Type scale

| Class | Size (mobile to desktop) | Use |
|---|---|---|
| `text-hero` | 40px to 68px | Home hero headline only |
| `text-d1` | 34px to 52px | Inner page titles, closing CTA |
| `text-d2` | 28px to 40px | Section titles |
| `text-d3` | 20px to 24px | Card titles |
| `text-lead` | 17px to 19px | Intro paragraphs |
| body | 16px | Everything else |

### 8.4 Shared classes (`@layer components` in `globals.css`)

| Class | What |
|---|---|
| `.wrap` | Centred container, max 1240px, side padding 20/32/40px |
| `.section` | Vertical section padding (64px to 112px) |
| `.label` | Small saffron label above a section title (sentence case) |
| `.btn` + `.btn-primary` | Saffron button (main action) |
| `.btn-dark` / `.btn-outline` / `.btn-ghost-light` | Dark green / white outlined / outlined for dark backgrounds |
| `.text-link` | Bold link with an arrow that nudges on hover |
| `.card` | White box, 1px border, 12px radius |
| `.prose-pragash` | Long-form text (posts, privacy policy) |
| `.field`, `.field-label`, `.field-error` | Form inputs |
| `.rise` | The one page-load animation (home hero) |
| `.on-dark` | Put on dark sections so `.label` turns saffron |

Motion is 150–220ms with `cubic-bezier(0.16,1,0.3,1)` (`ease-snap`). Everything respects "reduce motion" settings.

### 8.5 Components

Shared pieces live in `components/layout` (page frame) and `components/ui` (building blocks); the form lives in `features/forms`. The API route `app/api/forms/route.ts` imports its rules and Google client from `features/forms`, so a change to the form stays in one folder.

| Component | Props (main) | Notes |
|---|---|---|
| `PageHero` | `title`, `lead?`, `photo?`, `path?`, `trail?`, `children?` | Dark banner with a faded photo. `path` also publishes breadcrumb structured data |
| `SectionHeading` | `title`, `label?`, `intro?`, `action?`, `id?` | Title left, intro/action right on wide screens |
| `CtaBand` | `title`, `text?`, `primary`, `secondary?`, `flushTop?` | Green box; `flushTop` removes top spacing |
| `Photo` | `src`, `alt`, `sizes`, `ratio?`, `preload?`, `className?` | Use for any image in `public/images` |
| `SiteForm` | `kind`, `submitLabel`, `sentTitle`, `sentText`, `defaults?` | `kind` = `contact` / `volunteer` / `donation` |
| `GalleryGrid` | `images`, `label` | Masonry grid with a lightbox (arrow keys, Esc) |
| `SiteNav` | `items`, `cta`, `contact` | Mobile menu is rendered into `<body>` (portal) so the sticky header can't clip it |

### 8.6 Design rules

The full rules are in `.claude/skills/bespoke-web-design/SKILL.md` and `CLAUDE.md` (both kept on the local machine only, not in git). In short:
- no Inter, Roboto or Arial as display fonts;
- no purple gradients, neon or glassmorphism;
- don't centre everything;
- no uniform three-card grids;
- no hype words ("Unleash", "Elevate", "Seamless"…);
- one accent colour, 1px hairlines, asymmetric layouts, real content only.

Check every UI change at **360px** (phone) and **1280px** (desktop).

---

## 9. Forms and Google Sheets

### 9.1 How a submission travels

```
Visitor fills a form (SiteForm.tsx)
  └─ large photo? shrunk in the browser to fit under 4 MB
  └─ POST /api/forms/  (multipart form data)
        1. Refuse posts from other websites (403)
        2. Refuse bodies over 4.4 MB before reading them (413)
        3. Rate limit: 5 per client / 40 site-wide per 10 minutes (429)
        4. Hidden "website" field filled? It's a bot: pretend success
        5. Validate every field with zod (422 + messages under each field)
        6. Donation: screenshot must be a real JPG/PNG; re-encoded to a clean JPEG
        7. Upload screenshot to Google Drive (donations only)
        8. Append one row to the Google Sheet tab for that form
  └─ Visitor sees "Message sent" / "You're on the list" / "Receipt request received"
```

If Google isn't configured: in development the submission is printed in the terminal and the visitor sees success; in production the visitor sees "The form is offline right now. Email us at …". If Google fails, the visitor sees "The form couldn't be saved. Try again, or email us at …".

### 9.2 The forms

| Form | Page | Fields (* required) |
|---|---|---|
| Contact | `/contact/` | Name*, Email*, Phone, Subject, Message* |
| Volunteer | `/volunteer/` | Name*, Phone*, Email*, Town or village, How would you like to help? |
| Donation receipt | `/donate/` | Full name*, Amount (₹)*, Email*, Phone*, PAN*, PIN code*, Address line 1*, Address line 2, City*, State*, Country* (default India), Payment screenshot* |

**Validation** (`features/forms/schema.ts`):
- name 2–120 characters;
- valid email;
- phone 7–20 characters (digits, spaces, `+ ( ) -`);
- message 5–5000 characters (contact) or up to 3000 (volunteer);
- amount ₹100 to ₹1,00,00,000;
- PAN `ABCDE1234F` (saved in capitals);
- PIN 6 digits;
- screenshot JPG/PNG up to 4 MB.

Control characters are removed from every field, and line breaks are kept only in message fields.

### 9.3 The spreadsheet

One spreadsheet, **"Pragash website submissions"**, with three tabs. Row 1 is a bold, frozen header.

| Tab | Columns |
|---|---|
| **Messages** | Received (IST), Name, Email, Phone, Subject, Message, Status |
| **Volunteers** | Received (IST), Name, Phone, Email, Town or village, How they'd like to help, Status |
| **Donations** | Received (IST), Name, Amount (₹), Email, Phone, PAN, Address line 1, Address line 2, City, State, PIN code, Country, Payment screenshot (Drive link), Receipt sent? |

- The time is Indian time, e.g. `12/12/2026, 21:45`.
- Screenshots are saved in the **Payment screenshots** folder, named like `2026-12-12 21-45-03 Meera Singh.jpg`.
- The team uses the empty **Status** / **Receipt sent?** column to track follow-up.
- Values are stored as plain text, so input starting with `=` is never run as a formula.
- **Don't rename the tabs or reorder the columns.** The site writes by tab name and column position. To change columns, edit `sheetTabs` in `features/forms/schema.ts` and the sheet header together.
- The Donations tab contains PANs and addresses: share the spreadsheet only with the people who issue receipts.

### 9.4 One-time Google setup (about 10 minutes)

Do this signed in to the foundation's Google account (e.g. hellopragashfoundation@gmail.com).

1. Open [console.cloud.google.com](https://console.cloud.google.com), create a project (e.g. "Pragash website"), and enable the **Google Sheets API** and **Google Drive API** (APIs & Services → Library).
2. **OAuth consent screen** (Google Auth Platform):
   - App name "Pragash website", user type **External**, your email as support and developer contact.
   - Under Data access, add the scope `.../auth/drive.file`.
   - **Publish app** (Audience → *In production*). This step matters: in "Testing" mode the sign-in expires after 7 days and the forms stop saving.
   - `drive.file` needs no Google review. When you sign in you'll see an "unverified app" notice once; choose *Advanced → Continue*.
3. Credentials → **Create credentials → OAuth client ID → Desktop app**. Copy the client ID and secret into `.env.local`:
   ```
   GOOGLE_CLIENT_ID=…
   GOOGLE_CLIENT_SECRET=…
   ```
4. Run `bun run google:setup`, open the printed link and sign in. The script creates a **"Pragash website submissions"** folder containing the spreadsheet and a **"Payment screenshots"** folder. It then prints `GOOGLE_REFRESH_TOKEN`, `GOOGLE_SHEET_ID` and `GOOGLE_DRIVE_FOLDER_ID`.
5. Add all five values to `.env.local` and to **Vercel → Project → Settings → Environment Variables**. Redeploy, send a test message from `/contact/`, and check the row appears.

**Why this sign-in method:** Google service accounts have no Drive storage of their own and can't save files into a regular Gmail Drive. So the site signs in as the foundation's own account, limited to the `drive.file` scope: it can only see the sheet and folder the setup created, nothing else in that Drive.

**If the refresh token leaks:** revoke "Pragash website" at [myaccount.google.com/permissions](https://myaccount.google.com/permissions), then run `bun run google:setup` again and update the env values. It creates a new sheet and folder, so copy any rows across from the old one.

### 9.5 Limits

- **Uploads:** 4 MB per screenshot, because Vercel rejects request bodies over 4.5 MB. The browser shrinks larger photos first (`features/forms/shrink-image.ts`).
- **Rate limits:** 5 valid submissions per visitor and 40 site-wide per 10 minutes, kept in server memory (reset on restart, not shared between Vercel instances).
- No confirmation email goes to the visitor; the on-screen message is the confirmation. This was a deliberate decision.

---

## 10. SEO

| What | Where |
|---|---|
| Titles, descriptions, share photos | `content/seo.json`. Inner page titles get " \| Pragash Foundation" appended, so keep them under ~40 characters (home under ~60) and descriptions under ~160 |
| Share images (1200×630) | `public/og/<page>.jpg`, `public/og/post-<slug>.jpg`; run `bun run og` |
| Metadata builder | `lib/seo.ts`: `pageMetadata(key)` for pages, `buildMetadata()` for posts |
| Canonical URLs | Every page, absolute, on `https://pragashfoundation.org` (override with `NEXT_PUBLIC_SITE_URL`) |
| Social cards | Open Graph and Twitter `summary_large_image` on every page; posts use type `article` |
| Structured data | `NGO` + `WebSite` (all pages, `app/layout.tsx`), `BreadcrumbList` (inner pages via `PageHero`, posts), `BlogPosting` (posts), `FAQPage` (`/faq/`) |
| Sitemap | `/sitemap.xml`: 10 pages + every post, with images (all gallery photos included) |
| Robots | `/robots.txt`: allow all except `/api/`; links the sitemap |
| 404 page | `noindex`, no canonical |
| Old URLs | 12 permanent redirects; 52 spam/shop URL patterns answer `410 Gone`, so Google drops them faster |
| www | `www.pragashfoundation.org` redirects to `pragashfoundation.org` |
| Verification | `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` |

**After launch:**
1. Verify the site in Google Search Console and Bing Webmaster Tools.
2. Submit `https://pragashfoundation.org/sitemap.xml`.
3. Check **Security & Manual actions**, since the old site was hacked.
4. Use **Removals** for spam URLs still in results; they already return 410.
5. Create or claim a Google Business Profile for the Bettiah office, using the same name, address and phone number as the site.

---

## 11. Security

| Area | Protection |
|---|---|
| Response headers (`next.config.ts`) | Content-Security-Policy (only this site + Google Maps), HSTS (2 years), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (camera, mic, location… off), `Cross-Origin-Opener-Policy` |
| Forms | Same-origin check, 4.4 MB cap before reading, rate limits, honeypot, zod validation, control-character stripping, plain-text sheet values |
| Uploads | Must start with real JPG/PNG bytes; re-encoded with sharp (strips hidden payloads and GPS/EXIF data; refuses images over 40 megapixels) |
| Client IP | Uses `X-Real-IP` or the right-most `X-Forwarded-For` hop, which the visitor can't forge |
| Markdown | Raw HTML escaped; only safe link types |
| Structured data | `<` escaped so it can't break out of the script tag |
| External links | All new-tab links use `rel="noopener"` |
| Map | Google Maps iframe is sandboxed |
| Image optimiser | Local images only; fixed widths and qualities |
| Build | `check-content.ts` blocks scripts, spam and placeholders in `content/` |
| Old site files | All images verified as real images; SVGs contain only shapes; certificate PDFs contain no JavaScript or auto-actions |
| Dependencies | `bun audit`: no known vulnerabilities (run before each deploy) |
| Secrets | Only in `.env.local` and Vercel env vars, never committed |

`'unsafe-inline'` is allowed for scripts in the CSP because static Next.js pages need inline bootstrap scripts (nonces only work on dynamically rendered pages). The risk is low: nothing a visitor types is ever shown back on the site.

**When changing `next.config.ts` or `app/api/forms/route.ts`, re-check this section.**

---

## 12. Deployment

### 12.1 First deployment (Vercel)

1. **Put the code on GitHub:** create a *private* repository and push the project. (`.env.local`, `node_modules`, `.next` and `.vercel` are already ignored.)
2. **Import it into Vercel:** on vercel.com choose *Add New → Project* and select the repo. Vercel detects Next.js and bun (`bun.lock`) automatically; the build command is `bun run build`.
3. **Environment variables:** add the `GOOGLE_*` values (and optional verification codes). See [section 13](#13-environment-variables).
4. **Domain:**
   - In Vercel → *Settings → Domains*, add `pragashfoundation.org` and `www.pragashfoundation.org`, and set www to redirect to the bare domain.
   - Vercel shows the DNS records to add at your domain registrar (usually an `A` record for `@` and a `CNAME` for `www`). HTTPS certificates are automatic.
   - **Change only those records.** Leave existing `MX`/`TXT` records alone so email keeps working.
5. **Test:** open every page, send one test from each form, and check the Google Sheet.

### 12.2 Before going live, check

- [ ] UPI QR scanned with a phone; it opens the foundation's account
- [ ] Bank account number and IFSC confirmed by the foundation
- [ ] Google setup done; test rows appear in the sheet
- [ ] Consent screen is *In production* (not Testing)
- [ ] `bun run build` passes; `bun audit` clean

### 12.3 After going live

- [ ] **Shut down the old WordPress site.** It was hacked, so:
  - change the passwords for the old hosting/cPanel, domain registrar and Gmail;
  - turn on two-step verification for them;
  - cancel the old hosting.
- [ ] Search Console + sitemap + security check ([section 10](#10-seo))
- [ ] Google Business Profile

### 12.4 Later deployments

Push to the main branch on GitHub; Vercel builds and deploys automatically. Preview deployments are created for other branches.

---

## 13. Environment variables

Put them in `.env.local` for local use and in Vercel's settings for production. A template is in `.env.example`.

| Variable | Required | What |
|---|---|---|
| `GOOGLE_CLIENT_ID` | for forms | OAuth client ID (Desktop app) from Google Cloud |
| `GOOGLE_CLIENT_SECRET` | for forms | OAuth client secret |
| `GOOGLE_REFRESH_TOKEN` | for forms | Printed by `bun run google:setup`. **Secret** |
| `GOOGLE_SHEET_ID` | for forms | Printed by `bun run google:setup` |
| `GOOGLE_DRIVE_FOLDER_ID` | for forms | Printed by `bun run google:setup` (Payment screenshots folder) |
| `NEXT_PUBLIC_SITE_URL` | no | Defaults to `https://pragashfoundation.org` (from `site.json`) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | no | Search Console meta tag code |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | no | Bing Webmaster Tools code |

Variables starting with `NEXT_PUBLIC_` are visible in the browser; the others stay on the server. After changing variables in Vercel, **redeploy** for them to take effect.

---

## 14. Maintenance

| Task | How |
|---|---|
| Change text | Edit `content/`, then `bun run build` and push |
| Add a post / event / photo / FAQ | [Section 6](#6-editing-content) |
| Check for vulnerable packages | `bun audit` (monthly, and before deploys) |
| Update dependencies | `bun update`, then `bun run typecheck && bun run build`, and check pages at 360px and 1280px |
| Upgrade Next.js | Read the upgrade notes in `node_modules/next/dist/docs/` first. Next 16 differs from older versions: async `params`, `preload` instead of `priority` on images, `proxy` instead of `middleware` |
| Process submissions | Open the Google Sheet; mark Status / Receipt sent? |
| Rotate Google access | Revoke the app at myaccount.google.com/permissions, run `bun run google:setup`, update env vars |
| Spam getting through | Lower the limits in `app/api/forms/route.ts`, or add a shared store (Upstash) or Vercel firewall rules |

Before every deploy: `bun run typecheck`, `bun run build`, `bun audit`.

---

## 15. Troubleshooting

| Problem | Cause / fix |
|---|---|
| Mobile menu doesn't open on a phone (dev) | The phone's network IP isn't in `allowedDevOrigins` (`next.config.ts`), so JavaScript is blocked. Add it and restart `bun run dev` |
| Forms say "The form is offline right now" | `GOOGLE_*` env vars are missing in production. Add them in Vercel and redeploy |
| Forms say "couldn't be saved" | Google rejected the request. Check the Vercel function logs for `[forms] saving to Google failed`. Most common: the consent screen was left in Testing (token expired after 7 days), the app was revoked, or a tab was renamed. Re-run setup or fix the tab name |
| "Too many messages right now" | Rate limit reached (5 per visitor / 40 site-wide per 10 minutes). Wait 10 minutes |
| Build fails: "No dimensions recorded for …" | An image path in `content/` doesn't exist in `public/`, or `bun run images` wasn't run |
| Build fails in `check-content` | Content contains a blocked pattern (script tag, spam word, lorem ipsum). The message names the file |
| Share preview shows an old image | Run `bun run og`, deploy, then refresh the preview in Facebook's Sharing Debugger / LinkedIn Post Inspector |
| Google Map is blank | Check the CSP `frame-src` in `next.config.ts` still allows `maps.google.com` and `www.google.com` |
| `www` takes two redirects | Also set the www redirect in Vercel's domain settings |

---

## 16. Still to confirm with the foundation

- [ ] **Payment details:** test-scan `public/images/donate/upi-qr-code.png` (cropped from the old poster); confirm the bank details in `site.json`.
- [ ] **Events:** years and short descriptions (the old site had placeholders only).
- [ ] **"Host a workshop" card** in `editorial.json`: written from what the photos show; confirm it.
- [ ] **Founder photo:** the old site labelled two different men "Manoj Kumar"; the About page uses the photo from the old About page.
- [ ] **Gallery alt text:** currently generic; real descriptions help accessibility and image search.
- [ ] **Privacy policy:** consider adding that form submissions are stored in Google Sheets / Drive.
- [ ] **Founding date** in structured data is 2 December 2007 (campaign start); the trust was registered in 2018. Change it in `app/layout.tsx` if preferred.

---

## 17. History and decisions

- **Rebuilt from a hacked WordPress site.** The export contained 39 injected spam posts and a hidden script loader in 9 posts. Only the foundation's real content was carried over, rewritten as clean JSON/Markdown. Spam URLs now answer 410. **Never bring content back from the old site's raw export.**
- **What was left out:**
  - the WooCommerce shop and theme demo products;
  - comments;
  - lorem-ipsum demo pages;
  - "Who we are" paragraphs copied from another NGO ("nearly 100 countries");
  - the team grid (two different people were both labelled Manoj Kumar).
- **Next.js** was chosen because it's the developer's strongest framework; **bun** for all commands.
- **Forms go to Google Sheets, not email.** The foundation didn't want submissions emailed to its own inbox, and Vercel has no permanent disk. No confirmation emails are sent to visitors.
- **Design v2:** after the first version, the design was reworked for a more polished NGO feel (references: charity: water, The Nature Conservancy, SankalpTaru). That brought modest heading sizes, a full-bleed photo hero, a solid header (the old blurred header broke the mobile menu), and a consistent 12-column grid.
- **Removed files:** the one-off migration scripts, the migration plan, old WordPress design images and unused content fields were moved to `../pragash-removed-files/` (outside the project) on 12 December 2026. That folder can be deleted once nobody needs it.
