import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="wrap section">
      <p lang="hi" className="text-d1 text-accent-ink">यह पृष्ठ नहीं मिला</p>
      <h1 className="mt-4 text-d2">This page doesn’t exist</h1>
      <p className="mt-4 max-w-[52ch] text-muted">
        It may have moved when we rebuilt the site. Try the home page, or find what you need below.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Go to the home page</Link>
        <Link href="/donate/" className="btn btn-outline">Donate</Link>
        <Link href="/contact/" className="btn btn-outline">Contact us</Link>
      </div>
    </section>
  );
}
