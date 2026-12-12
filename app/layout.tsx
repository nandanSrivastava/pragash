import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans, Tiro_Devanagari_Hindi } from "next/font/google";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { JsonLd } from "@/components/ui/JsonLd";
import { site, about } from "@/lib/content";
import { siteUrl, siteTitle, seoPages, absolute, ORG_ID, WEBSITE_ID } from "@/lib/seo";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const hindi = Tiro_Devanagari_Hindi({
  weight: "400",
  subsets: ["devanagari", "latin"],
  variable: "--font-tiro",
  display: "swap",
});

const home = seoPages.home;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s | ${site.shortName}`,
  },
  description: home.description,
  applicationName: site.shortName,
  authors: [{ name: site.name, url: siteUrl }],
  creator: site.name,
  publisher: site.name,
  category: "nonprofit",
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    locale: "en_IN",
    title: home.title,
    description: home.description,
    images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: home.title }],
  },
  twitter: { card: "summary_large_image", title: home.title, description: home.description, images: ["/og/home.jpg"] },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Paste the codes from Google Search Console / Bing Webmaster Tools into .env.local to verify ownership.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: "#16301f",
};

/* One linked graph: the NGO, and the website it publishes. Pages refer to these by @id. */
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NGO",
      "@id": ORG_ID,
      name: site.name,
      alternateName: [site.shortName, "Pragash", "प्रगाश ईकोलोजिकल ग्रीनवे फाउंडेशन"],
      slogan: "Plant, Planet, Patriotism",
      description: home.description,
      url: `${siteUrl}/`,
      logo: { "@type": "ImageObject", url: absolute("/images/brand/emblem.png"), width: 512, height: 512 },
      image: absolute("/og/home.jpg"),
      email: site.contact.email,
      telephone: site.contact.mobile.replace(/\s/g, ""),
      foundingDate: "2007-12-02",
      founder: { "@type": "Person", name: about.founder.name },
      address: {
        "@type": "PostalAddress",
        streetAddress: "New Colony, Dak Bunglow Road",
        addressLocality: "Bettiah",
        addressRegion: "Bihar",
        postalCode: "845438",
        addressCountry: "IN",
      },
      areaServed: [
        { "@type": "AdministrativeArea", name: "West Champaran, Bihar" },
        { "@type": "Country", name: "India" },
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          telephone: site.contact.mobile.replace(/\s/g, ""),
          email: site.contact.email,
          areaServed: "IN",
          availableLanguage: ["en", "hi"],
        },
      ],
      knowsAbout: ["Tree plantation", "Environmental education", "Afforestation", "Indian freedom struggle"],
      sameAs: Object.values(site.socials),
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: `${siteUrl}/`,
      name: site.name,
      alternateName: site.shortName,
      inLanguage: "en-IN",
      publisher: { "@id": ORG_ID },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${sans.variable} ${hindi.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white"
        >
          Skip to content
        </a>
        <AnnouncementBar />
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <JsonLd data={structuredData} />
      </body>
    </html>
  );
}
