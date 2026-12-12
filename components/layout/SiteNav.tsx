"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Menu, X, Phone, Mail } from "lucide-react";

type Child = { label: string; href: string };
type Item = { label: string; href?: string; children?: Child[] };
type Props = {
  items: Item[];
  cta: { label: string; href: string };
  contact: { mobile: string; email: string };
};

function isActive(pathname: string, href?: string) {
  if (!href) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteNav({ items, cta, contact }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const linkBase = "relative block py-2 text-[0.9375rem] font-medium text-ink transition-colors duration-150 hover:text-accent-ink";

  return (
    <>
      {/* Desktop */}
      <nav aria-label="Main" className="hidden items-center lg:flex">
        <ul className="flex items-center gap-7">
          {items.map((item) =>
            item.children ? (
              <li key={item.label} className="group relative">
                <button type="button" aria-haspopup="true" className={`${linkBase} flex items-center gap-1`}>
                  {item.label}
                  <ChevronDown className="size-4 transition-transform duration-200 ease-snap group-focus-within:rotate-180 group-hover:rotate-180" aria-hidden />
                </button>
                <div className="invisible absolute left-1/2 top-full z-20 -translate-x-1/2 pt-4 opacity-0 transition duration-200 ease-snap group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <ul className="min-w-56 rounded-xl border border-line bg-white p-2 shadow-[0_18px_40px_-18px_rgb(22_48_31/0.35)]">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          aria-current={isActive(pathname, c.href) ? "page" : undefined}
                          className="block rounded-lg px-3.5 py-2.5 text-[0.9375rem] font-medium text-ink transition-colors duration-150 hover:bg-sage aria-[current=page]:text-accent-ink"
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ) : (
              <li key={item.label}>
                <Link
                  href={item.href!}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={`${linkBase} aria-[current=page]:text-accent-ink aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-[1.45rem] aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-accent`}
                >
                  {item.label}
                </Link>
              </li>
            ),
          )}
        </ul>
        <Link href={cta.href} className="btn btn-primary ml-8 min-h-11 px-5">
          {cta.label}
        </Link>
      </nav>

      {/* Mobile trigger */}
      <div className="flex items-center gap-2 lg:hidden">
        <Link href={cta.href} className="btn btn-primary min-h-10 px-4 text-sm">
          Donate
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex size-10 items-center justify-center rounded-lg border border-line text-ink"
        >
          <Menu className="size-5" aria-hidden />
          <span className="sr-only">Open menu</span>
        </button>
      </div>

      {/* Mobile panel: portalled to <body> so no ancestor (sticky header, filters) can clip or resize it */}
      {mounted &&
        createPortal(
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            hidden={!open}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/40" tabIndex={-1} />
            <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
              <div className="flex h-[4.25rem] items-center justify-between border-b border-line px-5">
                <span className="font-display text-xl text-ink">Menu</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex size-10 items-center justify-center rounded-lg border border-line text-ink"
                  autoFocus
                >
                  <X className="size-5" aria-hidden />
                  <span className="sr-only">Close menu</span>
                </button>
              </div>
              <nav aria-label="Main" className="flex-1 overflow-y-auto px-5 py-4">
                <ul>
                  {items.map((item) =>
                    item.children ? (
                      <li key={item.label} className="border-b border-line py-3">
                        <p className="py-1 text-sm font-semibold text-muted">{item.label}</p>
                        <ul>
                          {item.children.map((c) => (
                            <li key={c.href}>
                              <Link
                                href={c.href}
                                onClick={() => setOpen(false)}
                                aria-current={isActive(pathname, c.href) ? "page" : undefined}
                                className="block py-2 pl-3 text-lg font-medium text-ink aria-[current=page]:text-accent-ink"
                              >
                                {c.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ) : (
                      <li key={item.label} className="border-b border-line">
                        <Link
                          href={item.href!}
                          onClick={() => setOpen(false)}
                          aria-current={isActive(pathname, item.href) ? "page" : undefined}
                          className="block py-3.5 text-lg font-medium text-ink aria-[current=page]:text-accent-ink"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </nav>
              <div className="space-y-3 border-t border-line p-5">
                <Link href={cta.href} onClick={() => setOpen(false)} className="btn btn-primary w-full">
                  {cta.label}
                </Link>
                <div className="flex flex-col gap-2 text-sm">
                  <a href={`tel:${contact.mobile.replace(/\s/g, "")}`} className="flex items-center gap-2 text-body">
                    <Phone className="size-4" aria-hidden /> {contact.mobile}
                  </a>
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-2 break-all text-body">
                    <Mail className="size-4 shrink-0" aria-hidden /> {contact.email}
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
