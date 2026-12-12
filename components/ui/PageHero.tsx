import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "./JsonLd";
import { breadcrumbSchema } from "@/lib/seo";

type Props = {
  title: string;
  lead?: string;
  /** Background photo; darkened so the text always reads. */
  photo?: string;
  /** Extra crumbs between Home and this page. */
  trail?: { label: string; href: string }[];
  /** This page's path; when given, the breadcrumb is also published as structured data. */
  path?: string;
  children?: React.ReactNode;
};

/** Interior page opening: a dark band with a quiet photo, breadcrumb, title and lead. */
export function PageHero({ title, lead, photo = "/images/gallery/archive/100-5998-scaled.jpg", trail = [], path, children }: Props) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-ink text-on-dark">
      <Image src={photo} alt="" fill sizes="100vw" quality={70} className="-z-20 object-cover opacity-30" preload />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
      <div className="wrap py-14 sm:py-16 lg:py-24">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-[0.8125rem] text-on-dark/70">
            <li>
              <Link href="/" className="hover:text-accent">
                Home
              </Link>
            </li>
            {trail.map((c) => (
              <li key={c.href} className="flex items-center gap-1.5">
                <ChevronRight className="size-3.5" aria-hidden />
                <Link href={c.href} className="hover:text-accent">
                  {c.label}
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-1.5">
              <ChevronRight className="size-3.5" aria-hidden />
              <span aria-current="page" className="text-on-dark">
                {title}
              </span>
            </li>
          </ol>
        </nav>
        <h1 className="mt-5 max-w-3xl text-d1 text-white">{title}</h1>
        {lead && <p className="mt-5 max-w-2xl text-lead text-on-dark/85">{lead}</p>}
        {children}
      </div>
      {path && <JsonLd data={breadcrumbSchema([...trail.map((c) => ({ name: c.label, path: c.href })), { name: title, path }])} />}
    </section>
  );
}
