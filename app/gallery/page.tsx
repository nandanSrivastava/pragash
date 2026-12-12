import type { Metadata } from "next";
import { pageMetadata, seoPages } from "@/lib/seo";
import { FileText } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { GalleryGrid, type GalleryImage } from "@/components/GalleryGrid";
import { gallery, editorial, imageSize, assetUrl } from "@/lib/content";

export const metadata: Metadata = pageMetadata("gallery");

const albumAlt: Record<string, string> = {
  recent: "Collage of photos from a recent Pragash workshop and plantation",
  archive: "Photo from a Pragash plantation drive or workshop",
};

const chip = "inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-white hover:text-ink";

export default function GalleryPage() {
  // Older single photos first: they show the work most clearly. Recent collages follow.
  const albums = ["archive", "recent"].flatMap((id) => gallery.albums.filter((a) => a.id === id));
  return (
    <>
      <PageHero path={seoPages.gallery.path} title="Gallery" lead={editorial.pages.gallery.lead} photo="/images/gallery/archive/img-20190317-wa0186.jpg">
        <nav aria-label="Albums" className="mt-8 flex flex-wrap gap-2">
          {albums.map((a) => (
            <a key={a.id} href={`#${a.id}`} className={chip}>
              {a.title} <span className="opacity-70">{a.images.length}</span>
            </a>
          ))}
          <a href="#certificates" className={chip}>
            Certificates
          </a>
        </nav>
      </PageHero>

      {albums.map((album, i) => {
        const images: GalleryImage[] = album.images.map((img, n) => ({
          src: assetUrl(img.src),
          alt: img.alt || `${albumAlt[album.id]} (${n + 1})`,
          ...imageSize(img.src),
        }));
        return (
          <section
            key={album.id}
            id={album.id}
            className={`wrap ${i === 0 ? "pt-[clamp(3.5rem,2.5rem+3.5vw,5.5rem)]" : "pt-6"} pb-[clamp(3.5rem,2.5rem+3.5vw,5.5rem)]`}
            aria-labelledby={`${album.id}-title`}
          >
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
              <h2 id={`${album.id}-title`} className="text-d2">
                {album.title}
              </h2>
              <p className="text-sm text-muted">{album.images.length} photos</p>
            </div>
            <GalleryGrid images={images} label={album.title} />
          </section>
        );
      })}

      <section id="certificates" className="section bg-sage" aria-labelledby="cert-title">
        <div className="wrap grid gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <p className="label mb-3">Trust and transparency</p>
            <h2 id="cert-title" className="text-d2">
              Registration certificates
            </h2>
            <p className="mt-4 text-muted">
              Our 80G certificate lets Indian donors claim a 50% tax exemption. The 12AA certificate registers the trust as a
              charitable organisation under the Income Tax Act.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 md:col-span-6 md:col-start-7">
            {gallery.certificates.map((c) => (
              <li key={c.file}>
                <a
                  href={`/images/${c.file}`}
                  target="_blank"
                  rel="noopener"
                  className="card group flex h-full items-center gap-4 p-5 transition-colors duration-150 hover:border-ink sm:p-6"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
                    <FileText className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-display text-lg text-ink">{c.title}</span>
                    <span className="text-sm font-semibold text-accent-ink">Open PDF</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
