# Pragash Ecological Greenway Foundation website

Next.js 16 (App Router) + Tailwind CSS 4, run with **bun**.

**Full documentation: [DOCUMENTATION.md](DOCUMENTATION.md)**: content editing, design system, forms and Google Sheets, SEO, security, deployment, troubleshooting.

```bash
bun install
bun run dev          # http://localhost:3000
bun run build        # content safety check → image sizes → next build
bun run start        # serve the production build
bun run typecheck
```

## Where things live

| Path | What |
|---|---|
| `content/` | All site text and data (JSON + Markdown). Edit copy here, not in components. |
| `content/editorial.json` | Page copy: hero, programmes, timeline, page intros. |
| `content/seo.json` | Search titles, descriptions and share photos for each page. |
| `content/*.json` (others), `content/posts`, `content/pages` | Contacts, bank details, FAQ, events, gallery, About text, blog posts, privacy policy. All edited by hand. |
| `content/legacy-urls.json` | Old WordPress URLs: 301 redirects and 410 "gone" (spam posts, old shop). |
| `content/image-dims.json` | Generated at build by `scripts/image-dims.ts`. Don't edit. |
| `public/images/` | Photos, icons, certificates (PDF). |
| `app/` | Pages and the `/api/forms` handler. |
| `components/layout/`, `components/ui/` | Header, footer, nav; page hero, photo wrapper and other building blocks. `components/GalleryGrid.tsx` is the gallery. |
| `features/forms/` | The form component, fields and validation (`schema.ts`, shared by browser and server), photo shrinking and the Google Sheets/Drive client. |
| `lib/` | Content loader, Markdown and SEO helpers. |

## Still to confirm with the foundation

- **Payment details:** test-scan the UPI QR code (`public/images/donate/upi-qr-code.png`, cropped from the old poster), and confirm the bank details in `content/site.json`.
- **Events:** years and short descriptions (`content/events.json`; the old site had placeholders only).
- **"Host a workshop" card** (`content/editorial.json`): written from what the photos show; confirm it.
- **Founder photo:** the old site labelled two different men "Manoj Kumar"; the About page uses the photo from the old About page.
- **Gallery alt text:** currently generic ("Photo from a Pragash plantation drive").
- **Privacy policy:** optionally add that form submissions are stored in Google Sheets.

## Adding content

- **Blog post:** add `content/posts/<slug>.md` with `title`, `date`, `category`, `cover`, `excerpt` frontmatter, and put the cover image in `public/images/posts/`.
- **Photos:** drop images into `public/images/...`; `bun run build` (or `bun run images`) records their sizes.
- **Event:** add an entry to `content/events.json`.

## Forms

Contact, volunteer and donation-receipt forms post to `/api/forms`. The handler validates the input and saves each submission as a row in a **private Google Sheet**, with one tab per form: Messages, Volunteers, Donations. Donation screenshots go into a **private Google Drive folder**, and the row links to the screenshot. Nothing is emailed.

- Without the `GOOGLE_*` settings, `bun run dev` prints submissions in the terminal. Production instead answers "The form is offline right now. Email us at …".
- The site signs in as the foundation's own Google account with the `drive.file` scope. It can only reach the sheet and folder that the setup script created, nothing else in that Drive.
- Values are written as plain text, so a submission starting with `=` never runs as a formula.
- Use the empty **Status** / **Receipt sent?** column to track follow-up.
- Screenshots are capped at 4 MB, because Vercel refuses request bodies over 4.5 MB. Larger phone photos are shrunk in the browser before upload.

### One-time setup (about 10 minutes)

Do this signed in to the foundation's Google account (e.g. hellopragashfoundation@gmail.com).

1. Go to [console.cloud.google.com](https://console.cloud.google.com), create a project (e.g. "Pragash website"), and enable the **Google Sheets API** and the **Google Drive API** (APIs & Services → Library).
2. Set up the **OAuth consent screen** (Google Auth Platform → Branding/Audience):
   - App name "Pragash website", user type **External**, your email as support and developer contact.
   - Under Data access, add the scope `.../auth/drive.file`.
   - Then **Publish app** (Audience → In production). In "Testing" mode the sign-in expires after 7 days and the forms stop saving. `drive.file` needs no Google review. You'll see an "unverified app" notice once when you sign in; choose Advanced → Continue.
3. Credentials → **Create credentials → OAuth client ID → Desktop app**. Copy the client ID and secret into `.env.local` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
4. Run `bun run google:setup`, open the link it prints, and sign in with the same account. It creates a "Pragash website submissions" folder holding the spreadsheet and a "Payment screenshots" folder, then prints `GOOGLE_REFRESH_TOKEN`, `GOOGLE_SHEET_ID` and `GOOGLE_DRIVE_FOLDER_ID`.
5. Put all five `GOOGLE_*` values in `.env.local`, and in Vercel → Project → Settings → Environment Variables. Redeploy, then send a test message from `/contact/` and check that the row appears.

The Donations tab holds donors' PANs and addresses. Share the spreadsheet only with the people who issue receipts. If the refresh token ever leaks, revoke "Pragash website" at [myaccount.google.com/permissions](https://myaccount.google.com/permissions) and run the setup again.

## Deploying

Any Node host that runs `next start` works; Vercel needs no extra configuration. Set the environment variables from `.env.example`. `bun run build` runs `scripts/check-content.ts` first, so the build fails if spam, scripts or placeholder text ever get into `content/`.

## SEO

The site is set up for https://pragashfoundation.org (override with `NEXT_PUBLIC_SITE_URL`).

- **Titles, descriptions, share photos:** `content/seo.json`, one entry per page. Pages get " | Pragash Foundation" appended, so keep their titles under ~40 characters and descriptions under ~160.
- **Share images (1200×630):** `public/og/`, cropped from the photos named in `seo.json` and from post covers. Run `bun run og` after changing a photo or adding a post.
- **Every page** has a canonical URL, Open Graph and Twitter card tags, and exactly one `h1`. The 404 page is `noindex`.
- **Structured data (JSON-LD):** NGO and WebSite on every page; BreadcrumbList on inner pages; BlogPosting on posts; FAQPage on `/faq/`.
- **Crawling:** `/sitemap.xml` lists every page with its photos (gallery images included). `/robots.txt` allows everything except `/api/`. `/manifest.webmanifest` describes the site for phones.
- **Old URLs:** WordPress addresses redirect permanently to their new pages. The injected spam posts and the old shop answer `410 Gone`, which tells Google to drop them quickly (`content/legacy-urls.json`).
- **One host:** `www.pragashfoundation.org` redirects to `pragashfoundation.org`. Also set this redirect in your host's domain settings, so it happens in a single hop.

After launch:

1. Verify the site in [Google Search Console](https://search.google.com/search-console) and Bing Webmaster Tools. Put the verification codes in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` / `NEXT_PUBLIC_BING_SITE_VERIFICATION`, then redeploy.
2. Submit `https://pragashfoundation.org/sitemap.xml`.
3. The old site was hacked, so check **Security & Manual actions** in Search Console. Use **Removals** for any spam URLs still showing in results; they already return 410.
4. Create or claim a Google Business Profile for the Bettiah office, with the same name, address and phone number as the site.

## Security

What's in place (re-check after changing `next.config.ts` or `app/api/forms/route.ts`):

- **Headers** on every response (`next.config.ts`): Content-Security-Policy, HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP. The CSP allows only this site plus the Google Maps embed. `'unsafe-inline'` scripts are required because every page is statically generated (Next can only add nonces to dynamically rendered pages).
- **Forms** (`/api/forms`):
  - posts from other websites are refused (Origin / Sec-Fetch-Site);
  - requests over 4.4 MB are rejected before the body is read (Vercel’s own limit is 4.5 MB);
  - zod validation, with control characters stripped from every field;
  - submissions saved to Google with plain-text (RAW) values, so formula-looking input is never run;
  - a hidden honeypot field;
  - 5 valid submissions per client and 40 site-wide per 10 minutes;
  - payment screenshots must be real JPG/PNG files and are re-encoded with sharp, which drops hidden payloads and EXIF/GPS data and refuses decompression bombs.
- **Content:** Markdown escapes raw HTML and only allows http(s), mailto, tel and relative links. JSON-LD escapes `<`. The build blocks scripts, spam and lorem ipsum in `content/`.
- **Files from the old site:** every image's type was checked against its contents. The SVG icons hold only drawing elements. The certificate PDFs contain no JavaScript or auto-run actions (their one annotation is the Income Tax Department's signature field).

When deploying:

- **The proxy must set the client IP.** The rate limit uses `X-Real-IP`, or else the right-most `X-Forwarded-For` hop; the left-most entry can be forged by the client, so it is never used. Vercel, nginx (`proxy_set_header X-Real-IP $remote_addr;`) and Caddy handle this.
- **The rate limit lives in server memory.** It resets on restart, and serverless instances don't share it. If spam ever gets through, add a shared store such as Upstash or the host's firewall rules.
- **Serve over HTTPS only.** HSTS takes effect from the first HTTPS visit.
- **Run `bun audit`** before each deploy.
# pragash
