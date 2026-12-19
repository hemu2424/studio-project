import Image from "next/image";
import { videoEmbed } from "@/lib/utils";
export type ImageAsset = { url: string; alt: string; width: number; height: number };
export function Photograph({
  asset,
  priority = false,
  sizes = "(max-width: 800px) 100vw, 50vw",
  className = "",
}: {
  asset: ImageAsset | null;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  return (
    <div className={`image-frame ${className}`}>
      {asset ? (
        <Image src={asset.url} alt={asset.alt} fill sizes={sizes} priority={priority} />
      ) : (
        <div className="image-placeholder" aria-label="No photograph selected">
          A story yet to be shared.
        </div>
      )}
    </div>
  );
}
export function VideoEmbed({ url, title }: { url: string; title: string }) {
  const src = videoEmbed(url);
  return src ? (
    <iframe
      className="video-embed"
      src={src}
      title={title}
      loading="lazy"
      allow="fullscreen; picture-in-picture; encrypted-media"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  ) : null;
}
