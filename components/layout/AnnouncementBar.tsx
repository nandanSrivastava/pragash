import Link from "next/link";
import { editorial } from "@/lib/content";

export function AnnouncementBar() {
  const { text, short, cta } = editorial.announcement;
  return (
    <div className="bg-ink text-on-dark">
      <p className="wrap flex min-h-10 items-center justify-center gap-x-3 py-2 text-center text-[0.8125rem] leading-snug">
        <span className="sm:hidden">{short}</span>
        <span className="hidden sm:inline">{text}</span>
        <Link href={cta.href} className="shrink-0 font-semibold text-accent underline-offset-4 hover:underline">
          {cta.label}
        </Link>
      </p>
    </div>
  );
}
