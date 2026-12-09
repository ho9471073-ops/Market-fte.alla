import { useState } from 'react';
import { Package } from 'lucide-react';
import type { MediaKey } from '../data/catalog';
import { MEDIA_ASSETS } from '../utils/mediaMap';

interface ProductImageProps {
  mediaKey: MediaKey;
  alt: string;
  className?: string;
}

export function ProductImage({ mediaKey, alt, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const src = MEDIA_ASSETS[mediaKey];

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#EEF2EF] text-[#355245] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-8 h-8 opacity-60" aria-hidden="true" />
        <span className="text-sm font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading={mediaKey === 'hero' ? 'eager' : 'lazy'}
    />
  );
}
