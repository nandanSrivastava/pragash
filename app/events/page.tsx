import type { Metadata } from "next";
import { pageMetadata, seoPages } from "@/lib/seo";
import { Clock, MapPin } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { CtaBand } from "@/components/ui/CtaBand";
import { events, editorial } from "@/lib/content";

export const metadata: Metadata = pageMetadata("events");

export default function EventsPage() {
  return (
    <>
      <PageHero path={seoPages.events.path} title="Programmes" lead={editorial.pages.events.lead} photo="/images/gallery/archive/dscn2756-scaled.jpg" />
      <section className="section" aria-labelledby="events-title">
        <div className="wrap">
          <h2 id="events-title" className="text-d2">
            Through the year
          </h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-2">
            {events.map((e) => (
              <li key={e.title} className="card flex gap-5 p-5 sm:gap-6 sm:p-6">
                <p className="flex w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-lg bg-forest py-3 text-white">
                  <span className="text-[0.8125rem] font-semibold text-accent">{e.month}</span>
                  <span className="font-display text-[2rem] font-medium leading-none">{e.day}</span>
                </p>
                <div className="min-w-0 self-center">
                  <h3 className="font-display text-xl leading-snug text-ink">{e.title}</h3>
                  <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                    <div className="flex items-center gap-1.5">
                      <dt className="sr-only">Place</dt>
                      <MapPin className="size-4 text-accent-ink" aria-hidden />
                      <dd>{e.location}</dd>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <dt className="sr-only">Time</dt>
                      <Clock className="size-4 text-accent-ink" aria-hidden />
                      <dd>{e.time}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <CtaBand
        flushTop
        title="Want a workshop at your school or office?"
        text="Tell us when and where. Schools, colleges, associations and armed-forces units have hosted us."
        primary={{ label: "Invite us", href: "/contact/" }}
        secondary={{ label: "Volunteer", href: "/volunteer/" }}
      />
    </>
  );
}
