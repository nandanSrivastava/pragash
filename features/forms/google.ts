import "server-only";

/**
 * Minimal Google Sheets + Drive client for form submissions (plain fetch, no SDK).
 *
 * Auth: an OAuth refresh token for the foundation's own Google account, limited to the
 * `drive.file` scope, so the site can only touch the spreadsheet and folder it created
 * itself (scripts/google-setup.ts makes both). Nothing else in that Drive is readable.
 */

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const TIMEOUT_MS = 15_000;

export type GoogleConfig = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  sheetId: string;
  folderId: string;
};

export function googleConfig(): GoogleConfig | null {
  const {
    GOOGLE_CLIENT_ID: clientId,
    GOOGLE_CLIENT_SECRET: clientSecret,
    GOOGLE_REFRESH_TOKEN: refreshToken,
    GOOGLE_SHEET_ID: sheetId,
    GOOGLE_DRIVE_FOLDER_ID: folderId,
  } = process.env;
  if (!clientId || !clientSecret || !refreshToken || !sheetId || !folderId) return null;
  return { clientId, clientSecret, refreshToken, sheetId, folderId };
}

let cached: { token: string; expires: number } | null = null;

async function accessToken(cfg: GoogleConfig): Promise<string> {
  if (cached && Date.now() < cached.expires) return cached.token;
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      refresh_token: cfg.refreshToken,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const body = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string };
  if (!res.ok || !body.access_token) throw new Error(`Google token refresh failed: ${res.status} ${body.error ?? ""}`);
  cached = { token: body.access_token, expires: Date.now() + ((body.expires_in ?? 3600) - 120) * 1000 };
  return cached.token;
}

async function google(cfg: GoogleConfig, url: string, init: RequestInit): Promise<Response> {
  const token = await accessToken(cfg);
  const res = await fetch(url, {
    ...init,
    headers: { ...init.headers, authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    if (res.status === 401) cached = null;
    throw new Error(`Google API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  return res;
}

/**
 * Appends one row to a tab. RAW input keeps every value as plain text, so a submission that
 * starts with "=" or "+" is never run as a spreadsheet formula.
 */
export async function appendRow(cfg: GoogleConfig, tab: string, values: (string | number)[]) {
  const range = encodeURIComponent(`'${tab}'!A1`);
  await google(
    cfg,
    `https://sheets.googleapis.com/v4/spreadsheets/${cfg.sheetId}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ values: [values] }) },
  );
}

/** Uploads a file into the private submissions folder and returns its Drive link. */
export async function uploadFile(cfg: GoogleConfig, name: string, mimeType: string, content: Buffer): Promise<string> {
  const boundary = `pragash-${crypto.randomUUID()}`;
  const metadata = JSON.stringify({ name, mimeType, parents: [cfg.folderId] });
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`),
    Buffer.from(`--${boundary}\r\ncontent-type: ${mimeType}\r\n\r\n`),
    content,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  const res = await google(cfg, "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink", {
    method: "POST",
    headers: { "content-type": `multipart/related; boundary=${boundary}` },
    body,
  });
  const file = (await res.json()) as { id: string; webViewLink?: string };
  return file.webViewLink ?? `https://drive.google.com/file/d/${file.id}/view`;
}
