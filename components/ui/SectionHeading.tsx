type Props = {
  id?: string;
  label?: string;
  title: string;
  intro?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
};

/** Section opening: title on the left, intro or an action on the right from md up. */
export function SectionHeading({ id, label, title, intro, action, className = "" }: Props) {
  return (
    <div className={`grid gap-5 md:grid-cols-12 md:items-end md:gap-8 ${className}`}>
      <div className="md:col-span-7">
        {label && <p className="label mb-3">{label}</p>}
        <h2 id={id} className="text-d2">
          {title}
        </h2>
      </div>
      {(intro || action) && (
        <div className="md:col-span-5 md:justify-self-end md:text-right">
          {intro && <p className="max-w-md text-muted md:ml-auto md:text-left">{intro}</p>}
          {action && <div className={intro ? "mt-4" : ""}>{action}</div>}
        </div>
      )}
    </div>
  );
}
