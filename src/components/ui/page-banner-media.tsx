"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useProductAdminStore } from "@/lib/store";

export function isVideoMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return (
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) ||
    url.includes("/video/upload/") ||
    url.startsWith("data:video")
  );
}

export function PageBannerMedia({
  pageKey,
  fallback,
  alt,
  className = "object-cover",
}: {
  pageKey: string;
  fallback: string;
  alt: string;
  className?: string;
}) {
  const override = useProductAdminStore((s) => s.pageMedia?.[pageKey]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const src = (mounted && override) || fallback;
  const isVideo = isVideoMediaUrl(src);

  if (isVideo) {
    return (
      <video
        key={src}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        className={`w-full h-full ${className}`}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority
      unoptimized={src.startsWith("data:") || src.startsWith("http")}
      className={className}
    />
  );
}
