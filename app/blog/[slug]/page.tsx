import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { JsonLd } from "@/components/ui/JsonLd";
import { getPost, getPosts, formatDate, assetUrl } from "@/lib/content";
import { buildMetadata, breadcrumbSchema, absolute, ORG_ID, WEBSITE_ID } from "@/lib/seo";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}/`,
    image: `/og/post-${post.slug}.jpg`,
    type: "article",
    publishedTime: post.date,
  });
}

export default async function PostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();
  const others = getPosts().filter((p) => p.slug !== slug).slice(0, 3);
  const url = absolute(`/blog/${post.slug}/`);
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    image: [absolute(`/og/post-${post.slug}.jpg`), absolute(assetUrl(post.cover))],
    url,
    mainEntityOfPage: url,
    inLanguage: "en-IN",
    articleSection: post.category,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
  };

  return (
    <article>
      <header className="wrap pt-10 pb-10 md:pt-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/blog/" className="text-link text-sm">
            <ArrowLeft className="size-4" aria-hidden />
            All posts
          </Link>
          <h1 className="mt-6 text-d1">{post.title}</h1>
          <p className="mt-4 text-muted">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
        </div>
        <div className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-[var(--radius-card)]">
          <Photo src={post.cover} alt="" sizes="(min-width: 1024px) 64rem, 100vw" ratio="16 / 9" preload />
        </div>
      </header>
      <div className="wrap pb-[clamp(4rem,2.8rem+4.5vw,7rem)]">
        <div className="prose-pragash mx-auto max-w-3xl" dangerouslySetInnerHTML={{ __html: post.html }} />
      </div>
      {others.length > 0 && (
        <aside className="section bg-sage" aria-labelledby="more-title">
          <div className="wrap">
            <h2 id="more-title" className="text-d2">
              More from the campaign
            </h2>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}/`} className="group grid grid-cols-[5rem_1fr] items-center gap-5 py-5 sm:grid-cols-[6rem_1fr_auto]">
                    <Photo src={p.cover} alt="" sizes="96px" ratio="1 / 1" className="rounded-lg" />
                    <span>
                      <span className="block font-display text-lg leading-snug text-ink transition-colors duration-150 group-hover:text-accent-ink sm:text-xl">
                        {p.title}
                      </span>
                      <time dateTime={p.date} className="mt-1 block text-sm text-muted sm:hidden">
                        {formatDate(p.date)}
                      </time>
                    </span>
                    <time dateTime={p.date} className="hidden text-sm text-muted sm:block">
                      {formatDate(p.date)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}
      <JsonLd data={article} />
      <JsonLd data={breadcrumbSchema([{ name: "Blog", path: "/blog/" }, { name: post.title, path: `/blog/${post.slug}/` }])} />
    </article>
  );
}
