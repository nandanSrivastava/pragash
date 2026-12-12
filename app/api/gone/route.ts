/**
 * Old URLs that should disappear from search results: spam posts that were injected
 * into the previous WordPress site, and the retired shop. 410 tells crawlers "gone for good".
 */
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Page removed | Pragash Foundation</title></head>
<body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem;color:#1d3b26;background:#f6f8f3">
<h1 style="font-weight:500">This page has been removed</h1>
<p>It is no longer part of the Pragash Ecological Greenway Foundation website.</p>
<p><a href="/" style="color:#a35800">Go to the home page</a></p></body></html>`;

function gone() {
  return new Response(html, {
    status: 410,
    headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" },
  });
}

export const GET = gone;
export const HEAD = gone;
