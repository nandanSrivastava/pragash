import type { Metadata } from "next";
import { pageMetadata, seoPages } from "@/lib/seo";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { SiteForm } from "@/features/forms/SiteForm";
import { volunteer, editorial } from "@/lib/content";

export const metadata: Metadata = pageMetadata("volunteer");

const inline = "font-semibold text-ink underline underline-offset-4 hover:text-accent-ink";

export default function VolunteerPage() {
  const { volunteer: tile } = editorial.help;
  return (
    <>
      <PageHero path={seoPages.volunteer.path} title="Volunteer with us" lead={editorial.pages.volunteer.lead} photo="/images/gallery/archive/samir-066-scaled.jpg" />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Photo src={tile.photo} alt={tile.photoAlt} sizes="(min-width: 1024px) 38vw, 100vw" ratio="4 / 3" className="rounded-[var(--radius-card)]" />
            <h2 className="mt-8 text-d2">{volunteer.lead}</h2>
            <p className="mt-4 text-muted">{volunteer.text}</p>
            <p className="mt-5 text-muted">
              Not sure yet? See what a workshop looks like on our{" "}
              <Link href="/events/" className={inline}>
                programmes page
              </Link>{" "}
              or in the{" "}
              <Link href="/gallery/" className={inline}>
                gallery
              </Link>
              .
            </p>
          </div>
          <div className="card p-6 sm:p-8 lg:col-span-6 lg:col-start-7 lg:p-10">
            <h2 className="text-d3">Sign up</h2>
            <p className="mt-2 mb-8 text-muted">We’ll call you before the next workshop near you.</p>
            <SiteForm
              kind="volunteer"
              submitLabel="Sign up to volunteer"
              sentTitle="You’re on the list"
              sentText="Thank you. We’ll call you before our next workshop near you."
            />
          </div>
        </div>
      </section>
    </>
  );
}
