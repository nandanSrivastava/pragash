import type { Metadata } from "next";
import { pageMetadata, seoPages } from "@/lib/seo";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { getPosts, formatDate, editorial } from "@/lib/content";

export const metadata: Metadata = pageMetadata("blog");

export default function BlogPage() {
  const [first, ...rest] = getPosts();
  return (
    <>
      <PageHero path={seoPages.blog.path} title="Blog" lead={editorial.pages.blog.lead} photo="/images/gallery/archive/100-5991-scaled.jpg" />
      <section className="section">
        <div className="wrap">
          {first && (
            <Link href={`/blog/${first.slug}/`} className="group grid gap-6 md:grid-cols-12 md:items-center md:gap-8">
              <div className="overflow-hidden rounded-[var(--radius-card)] md:col-span-7">
                <Photo
                  src={first.cover}
                  alt=""
                  sizes="(min-width: 768px) 58vw, 100vw"
                  ratio="16 / 10"
                  className="transition-transform duration-[600ms] ease-snap group-hover:scale-[1.03]"
                  preload
                />
              </div>
              <div className="md:col-span-5">
                <p className="text-sm text-muted">
                  <time dateTime={first.date}>{formatDate(first.date)}</time>
                </p>
                <h2 className="mt-2 text-d2 transition-colors duration-150 group-hover:text-accent-ink">{first.title}</h2>
                <p className="mt-3 text-muted">{first.excerpt}</p>
              </div>
            </Link>
          )}
          <ul className="mt-14 grid gap-x-8 gap-y-12 border-t border-line pt-14 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}/`} className="group block">
                  <div className="overflow-hidden rounded-[var(--radius-card)]">
                    <Photo
                      src={post.cover}
                      alt=""
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      ratio="3 / 2"
                      className="transition-transform duration-[600ms] ease-snap group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-5 text-sm text-muted">
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                  </p>
                  <h2 className="mt-1.5 text-d3 transition-colors duration-150 group-hover:text-accent-ink">{post.title}</h2>
                  <p className="mt-2 line-clamp-3 text-[0.9375rem] text-muted">{post.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
