import type { Metadata } from "next";
import { pageMetadata, seoPages } from "@/lib/seo";
import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { JsonLd } from "@/components/ui/JsonLd";
import { faq, editorial } from "@/lib/content";

export const metadata: Metadata = pageMetadata("faq");

export default function FaqPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
  return (
    <>
      <PageHero path={seoPages.faq.path} title="Questions people ask" lead={editorial.pages.faq.lead} photo="/images/gallery/archive/dscn5142-scaled.jpg" />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="card divide-y divide-line px-5 sm:px-8 lg:col-span-8">
            {faq.map((f) => (
              <details key={f.question} className="group">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 sm:py-6 [&::-webkit-details-marker]:hidden">
                  <h2 className="font-sans text-base font-semibold leading-snug tracking-normal [text-wrap:pretty] text-ink transition-colors duration-150 group-hover:text-accent-ink sm:text-[1.0625rem]">{f.question}</h2>
                  <span aria-hidden="true" className="relative mt-1.5 size-4 shrink-0">
                    <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-ink" />
                    <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ink transition-transform duration-200 ease-snap group-open:scale-y-0" />
                  </span>
                </summary>
                <p className="max-w-[65ch] pb-6 text-muted">{f.answer}</p>
              </details>
            ))}
          </div>
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <div className="rounded-[var(--radius-card)] bg-sage p-6 sm:p-8">
              <span className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
                <MessageCircleQuestion className="size-5" aria-hidden />
              </span>
              <p className="mt-5 font-display text-d3 text-ink">Still unsure?</p>
              <p className="mt-3 text-muted">Ask us directly by phone, email or the contact form.</p>
              <Link href="/contact/" className="btn btn-dark mt-6">
                Contact us
              </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
      <JsonLd data={schema} />
    </>
  );
}
