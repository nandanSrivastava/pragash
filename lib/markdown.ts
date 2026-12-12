import { Marked } from "marked";

/**
 * Renders the project's own Markdown (posts, privacy policy). Raw HTML in the source is
 * escaped rather than passed through, so nothing but Markdown formatting reaches the page.
 */
const marked = new Marked({
  gfm: true,
  renderer: {
    html({ text }) {
      return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    },
    link({ href, tokens }) {
      const inner = this.parser.parseInline(tokens);
      const safe = /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? href.replace(/"/g, "%22") : "#";
      const external = /^https?:/i.test(safe) && !safe.includes("pragashfoundation.org");
      return `<a href="${safe}"${external ? ' rel="noopener noreferrer" target="_blank"' : ""}>${inner}</a>`;
    },
  },
});

export function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false });
}
