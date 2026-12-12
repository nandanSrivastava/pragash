import type { Metadata } from "next";
import { pageMetadata, seoPages } from "@/lib/seo";
import { Check, FileText, Landmark, QrCode } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { CopyButton } from "@/components/ui/CopyButton";
import { SiteForm } from "@/features/forms/SiteForm";
import { donate, site, editorial, assetUrl } from "@/lib/content";

export const metadata: Metadata = pageMetadata("donate");

export default function DonatePage() {
  const { bank } = site;
  const rows: { label: string; value: string; copy?: boolean }[] = [
    { label: "Account name", value: bank.accountName },
    { label: "Account number", value: bank.accountNumber, copy: true },
    { label: "IFSC", value: bank.ifsc, copy: true },
    { label: "Bank", value: bank.bank },
    { label: "Account type", value: bank.accountType },
    { label: "Branch", value: bank.branchAddress },
  ];
  const step = "inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[0.8125rem] font-semibold text-accent-ink";

  return (
    <>
      <PageHero path={seoPages.donate.path} title="Donate" lead={editorial.pages.donate.lead} photo="/images/gallery/archive/dscn4320-scaled.jpg">
        <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-on-dark">
          {editorial.trust.items.map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Check className="size-4 text-accent" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      </PageHero>

      {/* Step 1: pay */}
      <section className="section" aria-labelledby="pay-title">
        <div className="wrap">
          <p className={step}>Step 1</p>
          <h2 id="pay-title" className="mt-4 text-d2">
            Make your donation
          </h2>
          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            <div className="card p-5 sm:p-8 lg:col-span-7 lg:p-10">
              <h3 className="flex items-center gap-3 text-d3">
                <Landmark className="size-5 text-accent-ink" aria-hidden />
                Bank transfer
              </h3>
              <dl className="mt-6 divide-y divide-line border-y border-line">
                {rows.map((r) => (
                  <div key={r.label} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 sm:grid-cols-[10rem_1fr_auto]">
                    <dt className="col-span-2 text-sm text-muted sm:col-span-1">{r.label}</dt>
                    <dd className={`min-w-0 break-words font-semibold text-ink ${r.copy ? "whitespace-nowrap tabular-nums sm:text-[1.0625rem] sm:tracking-wider" : ""}`}>
                      {r.value}
                    </dd>
                    <dd className="justify-self-end">{r.copy && <CopyButton value={r.value} label={r.label} />}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="mt-8 font-sans text-base font-semibold tracking-normal text-ink">By cheque or draft</h3>
              <p className="mt-2 max-w-[60ch] text-muted">{donate.cheque}</p>
            </div>

            <figure className="card flex flex-col p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <h3 className="flex items-center gap-3 text-d3">
                <QrCode className="size-5 text-accent-ink" aria-hidden />
                UPI
              </h3>
              <div className="mx-auto mt-6 w-full max-w-[17rem] rounded-lg border border-line p-3">
                <Photo src="/images/donate/upi-qr-code.png" alt="UPI QR code for donations to Pragash Ecological Greenway Foundation" sizes="272px" />
              </div>
              <figcaption className="mt-6 text-sm text-muted">
                Scan with any UPI app: Google Pay, PhonePe, Paytm or your bank’s app.{" "}
                <a href={assetUrl(donate.heroImage)} className="font-semibold text-ink underline underline-offset-4 hover:text-accent-ink" target="_blank" rel="noopener">
                  Open the printable poster
                </a>
                .
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Step 2: receipt */}
      <section className="section bg-sage" aria-labelledby="receipt-title">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p className={step}>Step 2</p>
            <h2 id="receipt-title" className="mt-4 text-d2">
              Request your 80G receipt
            </h2>
            <p className="mt-5 text-muted">
              After paying, send us your details and a screenshot of the payment. We’ll email your receipt and issue
              Form 10BE for your tax return.
            </p>
            <ul className="mt-6 space-y-3 border-t border-line pt-6 text-[0.9375rem] text-muted">
              {donate.guidelines.slice(0, 2).map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            <p className="mt-8 text-sm font-semibold text-ink">Our registration certificates</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {donate.certificates.map((c) => (
                <li key={c}>
                  <a
                    href={assetUrl(c)}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 rounded-md border border-line-strong bg-white px-3 py-2 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink"
                  >
                    <FileText className="size-4 text-accent-ink" aria-hidden />
                    {c.includes("80g") ? "80G certificate" : "12AA certificate"}
                    <span className="font-normal text-muted">PDF</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-6 sm:p-8 lg:col-span-7 lg:col-start-6 lg:p-10">
            <SiteForm
              kind="donation"
              submitLabel="Request receipt"
              defaults={{ country: "India" }}
              sentTitle="Receipt request received"
              sentText="Thank you for your donation. We’ll check the payment and email your receipt."
            />
          </div>
        </div>
      </section>

      <section className="wrap py-12">
        <p className="max-w-[70ch] text-muted">
          Questions about your donation? Write to{" "}
          <a href={`mailto:${site.contact.email}`} className="font-semibold text-ink underline underline-offset-4 hover:text-accent-ink">
            {site.contact.email}
          </a>{" "}
          or call{" "}
          <a href={`tel:${site.contact.mobile.replace(/\s/g, "")}`} className="font-semibold text-ink underline underline-offset-4 hover:text-accent-ink">
            {site.contact.mobile}
          </a>
          .
        </p>
      </section>
    </>
  );
}
