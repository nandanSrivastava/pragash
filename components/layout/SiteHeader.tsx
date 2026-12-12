import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/content";
import { SiteNav } from "./SiteNav";

/* Solid white bar, no backdrop-filter: a filter would trap position:fixed descendants. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-[4.25rem] items-center justify-between gap-4 lg:h-[4.75rem]">
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={`${site.name}, home`}>
          <Image src="/images/brand/emblem.png" alt="" width={44} height={44} className="size-10 shrink-0 lg:size-11" preload />
          <span className="min-w-0 leading-none">
            <span className="block font-display text-[1.25rem] font-semibold tracking-[-0.01em] text-ink lg:text-[1.4rem]">Pragash</span>
            <span className="mt-1 block text-[0.625rem] font-medium leading-[1.2] text-muted sm:text-[0.6875rem] lg:text-xs">
              Ecological Greenway<br className="sm:hidden" /> Foundation
            </span>
          </span>
        </Link>
        <SiteNav items={site.nav.primary} cta={site.nav.cta} contact={{ mobile: site.contact.mobile, email: site.contact.email }} />
      </div>
    </header>
  );
}
