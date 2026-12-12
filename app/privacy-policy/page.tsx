import type { Metadata } from "next";
import { pageMetadata, seoPages } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { getPage } from "@/lib/content";

export const metadata: Metadata = pageMetadata("privacy");

export default function PrivacyPage() {
  const page = getPage("privacy-policy");
  return (
    <>
      <PageHero path={seoPages.privacy.path} title={page.title} />
      <article className="wrap section">
        <div className="prose-pragash mx-auto" dangerouslySetInnerHTML={{ __html: page.html }} />
      </article>
    </>
  );
}
