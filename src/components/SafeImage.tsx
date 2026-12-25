import { useState } from 'react';
import { Compass } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackBg?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackBg = 'from-[#EFE9FB] via-[#F9F4FC] to-[#FCEAF2]',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${fallbackBg} text-[#6D4AFF] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-10 h-10 opacity-60 mb-2" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="text-sm font-medium text-[#463A5E] px-4 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
