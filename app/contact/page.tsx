import type { Metadata } from "next";
import { pageMetadata, seoPages } from "@/lib/seo";
import { Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { SiteForm } from "@/features/forms/SiteForm";
import { SocialIcon, socialLabel } from "@/components/ui/SocialIcon";
import { contact, site, editorial } from "@/lib/content";

export const metadata: Metadata = pageMetadata("contact");

const inline = "font-semibold text-ink underline-offset-4 hover:text-accent-ink hover:underline";

export default function ContactPage() {
  const c = site.contact;
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(c.mapQuery)}&t=m&z=15&output=embed`;
  const icon = "flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-ink";
  return (
    <>
      <PageHero path={seoPages.contact.path} title="Contact us" lead={editorial.pages.contact.lead} photo="/images/gallery/archive/img-1489-scaled.jpg" />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <h2 className="text-d2">Reach the office</h2>
            <dl className="mt-8 space-y-6">
              <div className="flex gap-4">
                <span className={icon}>
                  <MapPin className="size-5" aria-hidden />
                </span>
                <div>
                  <dt className="text-sm text-muted">Office</dt>
                  <dd className="mt-0.5 text-ink">{c.address}</dd>
                </div>
              </div>
              <div className="flex gap-4">
                <span className={icon}>
                  <Phone className="size-5" aria-hidden />
                </span>
                <div>
                  <dt className="text-sm text-muted">Phone</dt>
                  <dd className="mt-0.5">
                    <a href={`tel:${c.mobile.replace(/\s/g, "")}`} className={inline}>
                      {c.mobile}
                    </a>
                    <span className="text-muted"> mobile</span>
                  </dd>
                  <dd>
                    <a href={`tel:${c.phone.replace(/-/g, "")}`} className={inline}>
                      {c.phone}
                    </a>
                    <span className="text-muted"> office</span>
                  </dd>
                </div>
              </div>
              <div className="flex gap-4">
                <span className={icon}>
                  <Mail className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <dt className="text-sm text-muted">Email</dt>
                  <dd className="mt-0.5 break-all text-[0.9375rem] sm:text-base">
                    <a href={`mailto:${c.email}`} className={inline}>
                      {c.email}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
            <div className="mt-10 border-t border-line pt-8">
              <p className="text-muted">{contact.text}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {Object.entries(site.socials).map(([key, url]) => (
                  <li key={key}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium text-ink transition-colors duration-150 hover:border-ink"
                    >
                      <SocialIcon name={key} className="size-4" />
                      {socialLabel[key] ?? key}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="card p-6 sm:p-8 lg:col-span-6 lg:col-start-7 lg:p-10">
            <h2 className="text-d3">Send a message</h2>
            <p className="mt-2 mb-8 text-muted">We reply by email.</p>
            <SiteForm
              kind="contact"
              submitLabel="Send message"
              sentTitle="Message sent"
              sentText="Thank you for writing. We’ll reply to the email address you gave."
            />
          </div>
        </div>
      </section>
      <section aria-label="Map" className="wrap pb-[clamp(4rem,2.8rem+4.5vw,7rem)]">
        <iframe
          title="Map showing the Pragash Foundation office in Bettiah"
          src={mapSrc}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          className="block h-[360px] w-full rounded-[var(--radius-card)] border border-line md:h-[440px]"
        />
      </section>
    </>
  );
}
