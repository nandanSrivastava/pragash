import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { site, editorial } from "@/lib/content";
import { SocialIcon, socialLabel } from "@/components/ui/SocialIcon";

const involved = [
  { label: "Volunteer", href: "/volunteer/" },
  { label: "Events", href: "/events/" },
  { label: "Donate", href: "/donate/" },
  { label: "FAQ", href: "/faq/" },
];

export function SiteFooter() {
  const { contact } = site;
  const year = new Date().getFullYear();
  const pages = site.nav.footer.filter((l) => !involved.some((i) => i.href === l.href));
  const heading = "mb-4 font-sans text-sm font-semibold tracking-normal text-white";
  const link = "text-on-dark/75 transition-colors duration-150 hover:text-accent";

  return (
    <footer className="on-dark bg-ink text-on-dark">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className="col-span-2 lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image src="/images/brand/emblem.png" alt="" width={48} height={48} className="size-12 rounded-full bg-white p-0.5" />
            <span className="font-display text-xl font-semibold text-white">Pragash Foundation</span>
          </Link>
          <p className="mt-5 max-w-sm text-[0.9375rem] text-on-dark/75">{editorial.footer.line}</p>
          <ul className="mt-6 flex gap-2.5">
            {Object.entries(site.socials).map(([key, url]) => (
              <li key={key}>
                <a
                  href={url}
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label={socialLabel[key] ?? key}
                  className="flex size-10 items-center justify-center rounded-full border border-white/20 text-on-dark transition-colors duration-150 hover:border-accent hover:bg-accent hover:text-ink"
                >
                  <SocialIcon name={key} className="size-[1.125rem]" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-6 xl:col-start-5">
          <h2 className={heading}>Foundation</h2>
          <ul className="space-y-2.5 text-[0.9375rem]">
            {pages.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/blog/" className={link}>
                Blog
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Get involved" className="lg:col-span-2">
          <h2 className={heading}>Get involved</h2>
          <ul className="space-y-2.5 text-[0.9375rem]">
            {involved.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-2 lg:col-span-3 xl:col-span-4">
          <h2 className={heading}>Reach us</h2>
          <address className="space-y-3 text-[0.9375rem] not-italic">
            <p className="flex gap-3 text-on-dark/75">
              <MapPin className="mt-1 size-4 shrink-0 text-accent" aria-hidden />
              {contact.address}
            </p>
            <a href={`tel:${contact.mobile.replace(/\s/g, "")}`} className={`flex items-center gap-3 ${link}`}>
              <Phone className="size-4 shrink-0 text-accent" aria-hidden />
              {contact.mobile}
            </a>
            <a href={`mailto:${contact.email}`} className={`flex items-center gap-3 [overflow-wrap:anywhere] ${link}`}>
              <Mail className="size-4 shrink-0 text-accent" aria-hidden />
              {contact.email}
            </a>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-6 text-[0.8125rem] text-on-dark/60 sm:flex-row sm:justify-between">
          <p>
            © {year} {site.name}
          </p>
          <p>Registered trust under the Indian Trusts Act, 1882</p>
        </div>
      </div>
    </footer>
  );
}
