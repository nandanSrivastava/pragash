import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { ArrowRight, Check, HandHeart, Sprout, Users, CalendarDays } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { editorial, getPosts, formatDate } from "@/lib/content";

export const metadata: Metadata = pageMetadata("home");

const statIcons = [CalendarDays, Sprout, HandHeart, Users];

export default function HomePage() {
  const { hero, stats, intro, about, programmes, quote, timeline, help, trust, field, news, closing } = editorial;
  const [featured, ...rest] = getPosts().slice(0, 3);

  return (
    <>
      {/* Hero: full-bleed photo, the Devanagari headline is the loud element. */}
      <section className="on-dark relative isolate flex min-h-[34rem] items-end overflow-hidden bg-ink text-white sm:min-h-[38rem] lg:min-h-[42rem] lg:items-center">
        <Image
          src={hero.photo}
          alt={hero.photoAlt}
          fill
          preload
          sizes="100vw"
          quality={80}
          className="-z-20 object-cover object-[70%_center]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/80 to-ink/50 lg:bg-gradient-to-r lg:from-ink/90 lg:via-ink/60 lg:to-transparent" />
        <div className="wrap pt-24 pb-28 lg:pt-20 lg:pb-32">
          <div className="max-w-2xl">
            <p className="rise flex items-center gap-3 text-sm font-semibold text-white" style={{ animationDelay: "80ms" }}>
              <span aria-hidden className="h-0.5 w-8 bg-accent" />
              {hero.kicker}
            </p>
            <h1 lang="hi" className="mt-4 text-hero text-white">
              {hero.headlineLines.map((line, i) => (
                <span key={line} className="rise block" style={{ animationDelay: `${160 + i * 120}ms` }}>
                  {line}
                </span>
              ))}
            </h1>
            <p className="rise mt-6 max-w-xl font-display text-lg italic text-on-dark sm:text-xl" style={{ animationDelay: "560ms" }}>
              {hero.gloss}
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "680ms" }}>
              <Link href={hero.primary.href} className="btn btn-primary">
                {hero.primary.label}
              </Link>
              <Link href={hero.secondary.href} className="btn btn-ghost-light">
                {hero.secondary.label}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats: a white card that overlaps the hero edge. */}
      <section aria-label="Pragash in numbers" className="wrap relative z-10 -mt-16 lg:-mt-20">
        <dl className="grid grid-cols-2 overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[0_24px_60px_-30px_rgb(22_48_31/0.35)] lg:grid-cols-4">
          {stats.map((s, i) => {
            const Icon = statIcons[i];
            return (
              <div
                key={s.label}
                className={`flex items-center gap-4 p-5 sm:p-7 ${i % 2 === 1 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <span className="hidden size-12 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-ink sm:flex">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="flex flex-col-reverse">
                  <dt className="text-[0.8125rem] text-muted sm:text-sm">{s.label}</dt>
                  <dd className="font-display text-[1.625rem] font-medium leading-tight text-ink sm:text-[2rem]">{s.value}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      </section>

      {/* Intro */}
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="label mb-3">About Pragash</p>
            <h2 className="text-d2">{intro.title}</h2>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-9">
            <p className="text-lead">{intro.text}</p>
            <div className="mt-7 rounded-[var(--radius-card)] bg-sage p-5">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <Sprout className="size-4 text-accent-ink" aria-hidden />
                {about.plants.title}
              </p>
              <p className="mt-1.5 text-[0.9375rem] text-muted">{about.plants.text}</p>
            </div>
            <Link href={intro.cta.href} className="text-link mt-7">
              {intro.cta.label}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* Programmes: asymmetric photo cards, 7/5 then 5/7. */}
      <section className="section bg-sage" aria-labelledby="programmes-title">
        <div className="wrap">
          <SectionHeading id="programmes-title" label="Programmes" title={programmes.title} intro={programmes.intro} />
          <ul className="mt-10 grid gap-4 md:grid-cols-12 lg:mt-14 lg:gap-5">
            {programmes.items.map((p, i) => (
              <li key={p.title} className={i === 0 || i === 3 ? "md:col-span-7" : "md:col-span-5"}>
                <Link
                  href={p.href}
                  className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-[var(--radius-card)] bg-ink sm:aspect-[16/10] md:aspect-auto md:h-[22rem] lg:h-[26rem]"
                >
                  <Image
                    src={p.photo}
                    alt={p.photoAlt}
                    fill
                    sizes="(min-width: 768px) 58vw, 100vw"
                    quality={70}
                    className="-z-20 object-cover transition-transform duration-[600ms] ease-snap group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/95 via-ink/45 to-ink/5" />
                  <div className="p-6 lg:p-8">
                    <h3 className="text-d3 text-white">{p.title}</h3>
                    <p className="mt-2 max-w-md text-[0.9375rem] text-on-dark/85">{p.text}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Quote */}
      <section className="on-dark bg-forest text-on-dark">
        <figure className="wrap grid gap-6 py-16 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-24">
          <blockquote className="lg:col-span-7">
            <p lang={quote.lang} className="text-[clamp(2rem,1.4rem+2.6vw,3.5rem)] leading-[1.25] text-white">
              {quote.text}
            </p>
          </blockquote>
          <figcaption className="border-l-2 border-accent pl-5 lg:col-span-4 lg:col-start-9">
            <p className="font-display text-xl italic text-white sm:text-2xl">{quote.translation}</p>
            <p className="mt-3 text-sm text-on-dark/70">{quote.source}</p>
          </figcaption>
        </figure>
      </section>

      {/* Timeline: a real sequence, so numbering by year is earned. */}
      <section className="section" aria-labelledby="timeline-title">
        <div className="wrap">
          <SectionHeading id="timeline-title" label="Our story" title={timeline.title} intro={timeline.intro} />
          <ol className="relative mt-12 grid gap-8 border-l border-line pl-7 lg:mt-16 lg:grid-cols-5 lg:gap-6 lg:border-t lg:border-l-0 lg:pt-10 lg:pl-0">
            {timeline.items.map((item, i) => {
              const goal = i === timeline.items.length - 1;
              return (
                <li key={item.year} className="relative">
                  <span
                    aria-hidden
                    className={`absolute -left-[2.0625rem] top-1.5 size-3 rounded-full ring-4 ring-white lg:-top-[2.9375rem] lg:left-0 ${goal ? "bg-accent" : "bg-forest"}`}
                  />
                  <p className={`font-display text-[1.75rem] font-medium leading-none ${goal ? "text-accent-ink" : "text-ink"}`}>{item.year}</p>
                  <h3 className="mt-3 font-sans text-base font-semibold tracking-normal text-ink">{item.title}</h3>
                  <p className="mt-2 text-[0.9375rem] text-muted">{item.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Take part: one large volunteer card, donate + host stacked beside it. */}
      <section className="section bg-sage" aria-labelledby="help-title">
        <div className="wrap">
          <SectionHeading id="help-title" label="Get involved" title={help.title} />
          <div className="mt-10 grid gap-5 lg:mt-14 lg:grid-cols-12">
            <article className="card flex flex-col overflow-hidden lg:col-span-7">
              <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-80 lg:flex-1">
                <Image src={help.volunteer.photo} alt={help.volunteer.photoAlt} fill sizes="(min-width: 1024px) 55vw, 100vw" quality={70} className="object-cover" />
              </div>
              <div className="p-6 sm:p-8">
                <h3 className="text-d3">{help.volunteer.title}</h3>
                <p className="mt-3 max-w-lg text-muted">{help.volunteer.text}</p>
                <Link href={help.volunteer.cta.href} className="btn btn-dark mt-6">
                  {help.volunteer.cta.label}
                </Link>
              </div>
            </article>
            <div className="grid gap-5 lg:col-span-5">
              <article className="card p-6 sm:p-8">
                <h3 className="text-d3">{help.donate.title}</h3>
                <p className="mt-3 text-muted">{help.donate.text}</p>
                <div className="mt-5 rounded-lg bg-accent-soft p-4">
                  <p className="text-sm font-semibold text-ink">{trust.title}</p>
                  <ul className="mt-2 space-y-1.5">
                    {trust.items.map((t) => (
                      <li key={t} className="flex gap-2 text-sm text-body">
                        <Check className="mt-0.5 size-4 shrink-0 text-accent-ink" aria-hidden />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href={help.donate.cta.href} className="btn btn-primary">
                    {help.donate.cta.label}
                  </Link>
                  <Link href={trust.cta.href} className="text-link text-sm">
                    {trust.cta.label}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </article>
              <article className="card p-6 sm:p-8">
                <h3 className="text-d3">{help.partner.title}</h3>
                <p className="mt-3 text-muted">{help.partner.text}</p>
                <Link href={help.partner.cta.href} className="text-link mt-5">
                  {help.partner.cta.label}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* From the field: full-bleed strip, swipeable on phones. */}
      <section className="section" aria-labelledby="field-title">
        <div className="wrap">
          <SectionHeading
            id="field-title"
            label="Gallery"
            title={field.title}
            intro={field.text}
            action={
              <Link href={field.cta.href} className="text-link">
                {field.cta.label}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
        </div>
        <ul className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:scroll-px-8 sm:px-8 lg:mt-14 lg:grid lg:grid-cols-5 lg:gap-1.5 lg:overflow-visible lg:px-0 lg:pb-0">
          {field.photos.map((p) => (
            <li key={p.src} className="w-[72vw] shrink-0 snap-start sm:w-[40vw] lg:w-auto">
              <Photo src={p.src} alt={p.alt} sizes="(min-width: 1024px) 20vw, 72vw" ratio="4 / 5" className="rounded-lg lg:rounded-none" />
            </li>
          ))}
        </ul>
      </section>

      {/* News: one featured post, two in a list. */}
      {featured && (
        <section className="section border-t border-line" aria-labelledby="news-title">
          <div className="wrap">
            <SectionHeading
              id="news-title"
              label="News"
              title={news.title}
              action={
                <Link href={news.cta.href} className="text-link">
                  {news.cta.label}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            />
            <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-10">
              <article className="lg:col-span-7">
                <Link href={`/blog/${featured.slug}/`} className="group block">
                  <div className="overflow-hidden rounded-[var(--radius-card)]">
                    <Photo
                      src={featured.cover}
                      alt=""
                      sizes="(min-width: 1024px) 55vw, 100vw"
                      ratio="16 / 9"
                      className="transition-transform duration-[600ms] ease-snap group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-5 text-sm text-muted">
                    <time dateTime={featured.date}>{formatDate(featured.date)}</time>
                  </p>
                  <h3 className="mt-2 text-d3 transition-colors duration-150 group-hover:text-accent-ink">{featured.title}</h3>
                  <p className="mt-2 line-clamp-2 max-w-xl text-muted">{featured.excerpt}</p>
                </Link>
              </article>
              <ul className="divide-y divide-line border-y border-line lg:col-span-5 lg:self-start">
                {rest.map((post) => (
                  <li key={post.slug}>
                    <Link href={`/blog/${post.slug}/`} className="group grid grid-cols-[6rem_1fr] items-start gap-5 py-5 sm:grid-cols-[8rem_1fr]">
                      <Photo src={post.cover} alt="" sizes="128px" ratio="1 / 1" className="rounded-lg" />
                      <div>
                        <p className="text-sm text-muted">
                          <time dateTime={post.date}>{formatDate(post.date)}</time>
                        </p>
                        <h3 className="mt-1.5 font-display text-lg leading-snug transition-colors duration-150 group-hover:text-accent-ink sm:text-xl">
                          {post.title}
                        </h3>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Closing call to action */}
      <section className="on-dark relative isolate overflow-hidden bg-ink text-white">
        <Image src={closing.photo} alt="" fill sizes="100vw" quality={70} className="-z-20 object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/80 to-ink/40" />
        <div className="wrap py-20 lg:py-28">
          <div className="max-w-xl">
            <h2 className="text-d1 text-white">{closing.title}</h2>
            <p className="mt-5 text-lead text-on-dark/85">{closing.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={closing.primary.href} className="btn btn-primary">
                {closing.primary.label}
              </Link>
              <Link href={closing.secondary.href} className="btn btn-ghost-light">
                {closing.secondary.label}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
