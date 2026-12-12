import type { Metadata } from "next";
import { pageMetadata, seoPages } from "@/lib/seo";
import Image from "next/image";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { CtaBand } from "@/components/ui/CtaBand";
import { about, editorial, home, assetUrl } from "@/lib/content";

export const metadata: Metadata = pageMetadata("about");

export default function AboutPage() {
  const { trusteeMessage: msg } = about;
  const story = editorial.about;
  // The source paragraph is long: show its first three sentences.
  const sentences = home.about.text.match(/[^.]+[.]/g) ?? [home.about.text];

  return (
    <>
      <PageHero path={seoPages.about.path} title="About us" lead={editorial.pages.about.lead} photo="/images/gallery/archive/dsc-3336-scaled.jpg" />

      {/* Story */}
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="label mb-3">Our story</p>
            <h2 className="text-d2">{story.title}</h2>
            <p className="mt-6 text-lead">{sentences[0].trim()}</p>
            <p className="mt-5 text-muted">{sentences.slice(1, 3).join(" ").trim()}</p>
            <div className="mt-8 border-l-2 border-accent pl-5">
              <p className="font-semibold text-ink">{story.plants.title}</p>
              <p className="mt-1 text-muted">{story.plants.text}</p>
            </div>
          </div>
          <figure className="lg:col-span-5 lg:col-start-8">
            <Photo src={story.photo} alt={story.photoAlt} sizes="(min-width: 1024px) 40vw, 100vw" ratio="4 / 5" className="rounded-[var(--radius-card)]" />
            <figcaption className="mt-3 text-sm text-muted">{story.caption}</figcaption>
          </figure>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="on-dark bg-forest text-on-dark" aria-label="Mission and vision">
        <div className="wrap grid gap-12 py-16 md:grid-cols-2 md:gap-0 lg:py-24">
          {(["mission", "vision"] as const).map((key, i) => (
            <div key={key} className={i === 0 ? "md:pr-12 lg:pr-20" : "border-white/15 max-md:border-t max-md:pt-12 md:border-l md:pl-12 lg:pl-20"}>
              <Image src={assetUrl(about[key].icon)} alt="" width={48} height={48} className="size-12 rounded-full bg-white p-2.5" unoptimized />
              <h2 className="mt-6 text-d2 text-white">Our {key}</h2>
              <p className="mt-4 text-lead text-on-dark/85">{about[key].text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trustee message */}
      <section className="section" aria-labelledby="message-title">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-8">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <div className="flex items-center gap-4 lg:block">
                <div className="w-24 shrink-0 lg:w-full">
                  <Photo
                    src={about.founder.photo}
                    alt={`${about.founder.name}, trustee`}
                    sizes="(min-width: 1024px) 28vw, 96px"
                    ratio="1 / 1"
                    className="rounded-full lg:rounded-[var(--radius-card)]"
                  />
                </div>
                <div className="lg:mt-5">
                  <p className="font-display text-d3 text-ink">{about.founder.name}</p>
                  <p className="text-muted">Trustee</p>
                </div>
              </div>
            </div>
          </aside>

          <article className="lg:col-span-7 lg:col-start-6">
            <p className="label mb-3">In the trustee’s words</p>
            <h2 id="message-title" className="text-d2">
              Trustee’s message
            </h2>
            <p className="mt-2 text-muted">In Hindi, as written by the trustee.</p>

            <blockquote lang="sa" className="mt-8 rounded-[var(--radius-card)] bg-sage px-6 py-6 text-[1.125rem] leading-[1.9] text-ink sm:px-8">
              {msg.invocation.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </blockquote>

            <div lang="hi" className="mt-8 max-w-[62ch] space-y-5 text-[1.0625rem] leading-[1.9]">
              {msg.body.map((p, i) => (
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>

            <figure className="mt-12 border-t border-line pt-10">
              <blockquote className="font-display text-d3 italic text-ink">
                {about.quote.text.map((q) => (
                  <p key={q} className="[&+p]:mt-4">
                    “{q}”
                  </p>
                ))}
              </blockquote>
              <figcaption className="mt-4 text-muted">{about.quote.author}</figcaption>
            </figure>
          </article>
        </div>
      </section>

      {/* Objectives */}
      <section className="section bg-sage" aria-labelledby="objectives-title">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p className="label mb-3">Objectives</p>
            <h2 id="objectives-title" className="text-d2">
              What the trust works towards
            </h2>
          </div>
          <ul className="card divide-y divide-line lg:col-span-7 lg:col-start-6">
            {about.objectives.map((o) => (
              <li key={o} className="flex gap-4 px-6 py-5 sm:px-8">
                <span aria-hidden="true" className="mt-[0.6em] size-2 shrink-0 rounded-full bg-accent" />
                {o}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        title="Take part in the next workshop"
        text="Plant with us, or fund the saplings for the next one."
        primary={{ label: "Volunteer with us", href: "/volunteer/" }}
        secondary={{ label: "Donate", href: "/donate/" }}
      />
    </>
  );
}
