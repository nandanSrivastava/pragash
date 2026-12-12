/**
 * One-time setup for storing form submissions in Google Sheets + Drive.
 *
 *   1. Put GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local (README → Forms explains how to get them).
 *   2. Run `bun run google:setup` and sign in with the foundation's Google account.
 *
 * It creates, in that account's Drive:
 *   Pragash website submissions/            (folder)
 *     ├─ Pragash website submissions        (spreadsheet: Messages, Volunteers, Donations tabs)
 *     └─ Payment screenshots/               (folder for donation screenshots)
 * and prints GOOGLE_REFRESH_TOKEN, GOOGLE_SHEET_ID and GOOGLE_DRIVE_FOLDER_ID for .env.local / Vercel.
 *
 * Scope is drive.file only: the site can reach the files it created here and nothing else.
 */
import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { spawn } from "node:child_process";
import { sheetTabs } from "../features/forms/schema";

const SCOPE = "https://www.googleapis.com/auth/drive.file";
const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = process.env;
if (!clientId || !clientSecret) {
  console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local first (see README → Forms).");
  process.exit(1);
}

/* ---------- 1. Sign in (loopback redirect + PKCE, as Google recommends for desktop apps) ---------- */
const verifier = randomBytes(32).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");
const state = randomBytes(16).toString("hex");

const code = await new Promise<{ code: string; redirectUri: string }>((resolve, reject) => {
  let redirectUri = "";
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (url.pathname !== "/callback") {
      res.writeHead(404).end("Not found");
      return;
    }
    const error = url.searchParams.get("error");
    const got = url.searchParams.get("code");
    server.close();
    if (error || !got || url.searchParams.get("state") !== state) {
      res.writeHead(400).end("Sign-in failed. Close this tab and run the setup again.");
      reject(new Error(error ?? "Sign-in was not completed."));
      return;
    }
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" }).end("Signed in. You can close this tab and return to the terminal.");
    resolve({ code: got, redirectUri });
  });
  server.listen(0, "127.0.0.1", () => {
    redirectUri = `http://127.0.0.1:${(server.address() as AddressInfo).port}/callback`;
    const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    auth.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: SCOPE,
      access_type: "offline",
      prompt: "consent",
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
    }).toString();
    console.log("\nOpen this link and sign in with the foundation's Google account:\n\n" + auth.toString() + "\n");
    const opener = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open";
    spawn(opener, [auth.toString()], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
  });
});

const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    code: code.code,
    code_verifier: verifier,
    grant_type: "authorization_code",
    redirect_uri: code.redirectUri,
  }),
});
const tokens = (await tokenRes.json()) as { access_token?: string; refresh_token?: string; error_description?: string };
if (!tokens.access_token || !tokens.refresh_token) {
  console.error("Google did not return a refresh token:", tokens.error_description ?? tokens);
  process.exit(1);
}

async function api<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { ...init.headers, authorization: `Bearer ${tokens.access_token}`, "content-type": "application/json" },
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}

/* ---------- 2. Folders ---------- */
const folder = (name: string, parent?: string) =>
  api<{ id: string }>("https://www.googleapis.com/drive/v3/files?fields=id", {
    method: "POST",
    body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder", ...(parent ? { parents: [parent] } : {}) }),
  });
const root = await folder("Pragash website submissions");
const screenshots = await folder("Payment screenshots", root.id);

/* ---------- 3. Spreadsheet: one tab per form, bold frozen header row ---------- */
const sheet = await api<{ spreadsheetId: string; spreadsheetUrl: string }>("https://sheets.googleapis.com/v4/spreadsheets", {
  method: "POST",
  body: JSON.stringify({
    properties: { title: "Pragash website submissions", locale: "en_IN", timeZone: "Asia/Kolkata" },
    sheets: Object.values(sheetTabs).map(({ tab, columns }) => ({
      properties: { title: tab, gridProperties: { frozenRowCount: 1 } },
      data: [
        {
          rowData: [
            {
              values: columns.map((c) => ({
                userEnteredValue: { stringValue: c.label },
                userEnteredFormat: { textFormat: { bold: true }, backgroundColor: { red: 0.95, green: 0.96, blue: 0.94 } },
              })),
            },
          ],
        },
      ],
    })),
  }),
});
// Move the spreadsheet into the submissions folder.
await api(`https://www.googleapis.com/drive/v3/files/${sheet.spreadsheetId}?addParents=${root.id}&removeParents=root&fields=id`, {
  method: "PATCH",
  body: "{}",
});

console.log(`
Done. The spreadsheet is here (bookmark it, and share it only with the people who issue receipts):
${sheet.spreadsheetUrl}

Add these to .env.local, and to Vercel → Project → Settings → Environment Variables:

GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}
GOOGLE_SHEET_ID=${sheet.spreadsheetId}
GOOGLE_DRIVE_FOLDER_ID=${screenshots.id}

Keep GOOGLE_REFRESH_TOKEN secret: it lets the site write to these files.
`);
