'use client';

import React, { useState } from 'react';
import { Cookie } from 'lucide-react';

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F4ECE2] text-[#9C8476] ${className}`}
        aria-label={alt}
      >
        <Cookie className="h-9 w-9 stroke-[1.5]" />
        <span className="mt-1.5 text-xs font-medium tracking-wide text-[#6E5649]">
          Foto Belum Tersedia
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
}
