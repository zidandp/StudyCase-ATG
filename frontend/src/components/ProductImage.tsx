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
        className={`flex flex-col items-center justify-center bg-[#F5EBE0] text-[#9C7B6B] ${className}`}
        aria-label={alt}
      >
        <Cookie className="h-10 w-10 stroke-[1.5]" />
        <span className="mt-1.5 text-xs font-medium tracking-wide text-[#8C6D5E]">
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
