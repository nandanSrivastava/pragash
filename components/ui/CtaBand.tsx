import Link from "next/link";

type Action = { label: string; href: string };
type Props = {
  title: string;
  text?: string;
  primary: Action;
  secondary?: Action;
  /** Drop the top padding when the section above already ends with white space. */
  flushTop?: boolean;
};

/** Closing call to action for interior pages: a forest band, text left, actions right. */
export function CtaBand({ title, text, primary, secondary, flushTop }: Props) {
  return (
    <section className={`wrap pb-[clamp(4rem,2.8rem+4.5vw,7rem)] ${flushTop ? "" : "pt-[clamp(4rem,2.8rem+4.5vw,7rem)]"}`}>
      <div className="on-dark grid gap-8 rounded-[var(--radius-card)] bg-forest px-6 py-10 text-on-dark sm:px-10 md:grid-cols-12 md:items-center lg:px-14 lg:py-14">
        <div className="md:col-span-7">
          <h2 className="text-d2 text-white">{title}</h2>
          {text && <p className="mt-3 max-w-xl text-on-dark/85">{text}</p>}
        </div>
        <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
          <Link href={primary.href} className="btn btn-primary">
            {primary.label}
          </Link>
          {secondary && (
            <Link href={secondary.href} className="btn btn-ghost-light">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
