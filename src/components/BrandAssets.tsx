import { useState } from 'react';
import { PARLA_BOTANICAL_URL, PARLA_CREST_URL } from '../data/parlaStore';

interface BrandCrestProps {
  size?: 'sm' | 'md' | 'lg';
  borderClassName?: string;
}

export function BrandCrest({ size = 'lg', borderClassName = 'border-outline-variant' }: BrandCrestProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm' ? 'w-10 h-10' : size === 'md' ? 'w-11 h-11' : 'w-12 h-12';

  return (
    <div
      className={`${dims} rounded-full bg-surface-container-lowest border ${borderClassName} p-0.5 flex items-center justify-center shrink-0 overflow-hidden`}
    >
      {!failed ? (
        <img
          src={PARLA_CREST_URL}
          alt="PARLA International crest"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain"
        />
      ) : (
        <svg
          viewBox="0 0 48 48"
          className="w-full h-full text-primary"
          aria-label="PARLA International emblem"
        >
          <circle cx="24" cy="24" r="21" fill="#EBF3EE" stroke="#C7A45A" strokeWidth="1.5" />
          <path
            d="M24 10c-5 4-8 9-8 14s3 10 8 14c5-4 8-9 8-14s-3-10-8-14z"
            fill="#123C32"
            opacity="0.88"
          />
          <circle cx="24" cy="24" r="4" fill="#C7A45A" />
        </svg>
      )}
    </div>
  );
}

export function BotanicalEmblem() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative rounded-lg overflow-hidden border border-outline-variant bg-surface-container">
      {!failed ? (
        <img
          src={PARLA_BOTANICAL_URL}
          alt="Olive and acacia branch in warm natural light symbolizing unity and peace"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-56 lg:h-72 object-cover"
        />
      ) : (
        <div className="w-full h-56 lg:h-72 bg-gradient-to-br from-primary-container via-surface-container-low to-secondary-container flex flex-col items-center justify-center p-6 text-center">
          <span className="material-symbols-outlined text-[48px] text-primary mb-2" aria-hidden="true">
            eco
          </span>
          <p className="font-headline text-headline-sm text-primary">
            Pan-African Religious Leaders Assembly
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Olive &amp; Acacia Emblem of Peace
          </p>
        </div>
      )}
    </div>
  );
}
