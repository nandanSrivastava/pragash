import sharp from "sharp";
import { schemas, sheetTabs, MAX_UPLOAD_BYTES, UPLOAD_TYPES, type FormKind } from "@/features/forms/schema";
import { googleConfig, appendRow, uploadFile } from "@/features/forms/google";
import site from "@/content/site.json";

/*
  Best-effort abuse limits (in memory, reset when the server restarts):
  - per client: 5 valid submissions per 10 minutes;
  - site-wide: 40 valid submissions per 10 minutes, so even an attacker who rotates addresses
    can't flood the inbox. Real traffic for this site is a handful of messages a day.
*/
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_CLIENT = 5;
const MAX_SITE_WIDE = 40;
const MAX_TRACKED_CLIENTS = 5000;
const hits = new Map<string, number[]>();
let siteHits: number[] = [];

/** Total request size we accept: a 4 MB screenshot plus the text fields (under Vercel's 4.5 MB limit). */
const MAX_BODY_BYTES = Math.floor(4.4 * 1024 * 1024);

function prune(now: number) {
  siteHits = siteHits.filter((t) => now - t < WINDOW_MS);
  if (hits.size > MAX_TRACKED_CLIENTS) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
    // Still too many (a flood of distinct addresses): drop the oldest entries.
    for (const key of hits.keys()) {
      if (hits.size <= MAX_TRACKED_CLIENTS) break;
      hits.delete(key);
    }
  }
}

/** Only submissions that pass validation count, so people correcting typos aren't locked out. */
function rateLimited(client: string) {
  const now = Date.now();
  prune(now);
  const recent = (hits.get(client) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.set(client, recent);
  return recent.length >= MAX_PER_CLIENT || siteHits.length >= MAX_SITE_WIDE;
}
function recordHit(client: string) {
  const now = Date.now();
  siteHits.push(now);
  hits.get(client)?.push(now) ?? hits.set(client, [now]);
}

/**
 * The client address as seen by our own proxy. The left-most X-Forwarded-For entry is whatever
 * the client claimed, so it is never used; X-Real-IP and the right-most hop are set by the proxy
 * in front of the app (Vercel, nginx, Caddy).
 */
function clientKey(request: Request) {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const hops = request.headers.get("x-forwarded-for")?.split(",").map((h) => h.trim()).filter(Boolean);
  return hops?.at(-1) ?? "unknown";
}

/** Reject posts made from other websites (a page elsewhere silently submitting our forms). */
function sameOrigin(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser clients; still rate limited and validated
  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Submission time as people in Bettiah read it, e.g. "12/12/2026, 21:45". */
const received = () =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(new Date());

/** Sortable India-time stamp for file names, e.g. "2026-12-12 21-45-03". */
const fileStamp = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 19).replace("T", " ").replace(/:/g, "-");

function isImage(bytes: Uint8Array) {
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = [0x89, 0x50, 0x4e, 0x47].every((b, i) => bytes[i] === b);
  return jpeg || png;
}

const fail = (status: number, error: string, fieldErrors?: Record<string, string>) =>
  Response.json({ ok: false, error, fieldErrors }, { status });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, "Forms can only be sent from the Pragash website.");

  // Check the declared size before reading anything, so a huge upload is refused up front.
  const length = Number(request.headers.get("content-length"));
  if (!Number.isFinite(length) || length <= 0) return fail(411, "The form data couldn’t be read. Refresh the page and try again.");
  if (length > MAX_BODY_BYTES) {
    return fail(413, "Some fields need fixing. They’re marked below.", { screenshot: "Upload a JPG or PNG up to 4 MB." });
  }

  const client = clientKey(request);
  if (rateLimited(client)) {
    return fail(429, `Too many messages right now. Try again in a few minutes, or email us at ${site.contact.email}.`);
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return fail(400, "The form data couldn’t be read. Refresh the page and try again.");
  }

  // Honeypot filled in: pretend success so bots don't retry.
  if (String(data.get("website") ?? "") !== "") return Response.json({ ok: true });

  const kind = String(data.get("form") ?? "") as FormKind;
  if (!(kind in schemas)) return fail(400, "Unknown form.");

  const values = Object.fromEntries(
    [...data.entries()].filter(([, v]) => typeof v === "string").map(([k, v]) => [k, v as string]),
  );
  const parsed = schemas[kind].safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] ??= issue.message;
    }
    return fail(422, "Some fields need fixing. They’re marked below.", fieldErrors);
  }

  let screenshot: Buffer | null = null;
  if (kind === "donation") {
    const file = data.get("screenshot");
    if (!(file instanceof File) || file.size === 0) {
      return fail(422, "Some fields need fixing. They’re marked below.", { screenshot: "Attach your payment screenshot." });
    }
    if (file.size > MAX_UPLOAD_BYTES || !UPLOAD_TYPES.includes(file.type)) {
      return fail(422, "Some fields need fixing. They’re marked below.", { screenshot: "Upload a JPG or PNG up to 4 MB." });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isImage(bytes)) {
      return fail(422, "Some fields need fixing. They’re marked below.", { screenshot: "This file isn’t a JPG or PNG image." });
    }
    // Re-encode the image: this drops anything hidden in the file (extra payloads, EXIF and GPS
    // data) and refuses decompression bombs. Only freshly encoded pixels reach the inbox.
    let clean: Buffer;
    try {
      clean = await sharp(bytes, { limitInputPixels: 40_000_000, failOn: "error" })
        .rotate()
        .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
    } catch {
      return fail(422, "Some fields need fixing. They’re marked below.", { screenshot: "This image couldn’t be read. Try another screenshot." });
    }
    screenshot = clean;
  }

  recordHit(client);
  const fields = parsed.data as Record<string, string | number | undefined>;

  const google = googleConfig();
  if (!google) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[forms] Google Sheet not configured; would have saved a ${sheetTabs[kind].tab} row:`, fields, screenshot ? `(+ screenshot, ${screenshot.length} bytes)` : "");
      return Response.json({ ok: true, dev: true });
    }
    console.error("[forms] GOOGLE_* environment variables are not set; see README → Forms.");
    return fail(503, `The form is offline right now. Email us at ${site.contact.email} instead.`);
  }

  try {
    const when = received();
    let screenshotLink = "";
    if (screenshot) {
      const safeName = String(fields.name).replace(/[^\p{L}\p{N} ]+/gu, "").trim().slice(0, 40) || "donor";
      screenshotLink = await uploadFile(google, `${fileStamp()} ${safeName}.jpg`, "image/jpeg", screenshot);
    }
    const row = sheetTabs[kind].columns.map(({ key }) => {
      if (key === "received") return when;
      if (key === "screenshot") return screenshotLink;
      if (key === "status") return "";
      return fields[key] ?? "";
    });
    await appendRow(google, sheetTabs[kind].tab, row);
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[forms] saving to Google failed", err);
    return fail(502, `The form couldn’t be saved. Try again, or email us at ${site.contact.email}.`);
  }
}
