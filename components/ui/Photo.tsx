import Image from "next/image";
import { imageSize, assetUrl } from "@/lib/content";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  preload?: boolean;
  /** Crop to this aspect ratio (e.g. "4 / 5"); otherwise the photo keeps its own shape. */
  ratio?: string;
};

/** next/image with intrinsic dimensions looked up from content/image-dims.json. */
export function Photo({ src, alt, sizes, className = "", preload, ratio }: Props) {
  const url = assetUrl(src);
  const { width, height } = imageSize(url);
  return (
    <Image
      src={url}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      preload={preload}
      quality={70}
      className={`h-auto w-full object-cover ${className}`}
      style={ratio ? { aspectRatio: ratio } : undefined}
    />
  );
}
