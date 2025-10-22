'use client';

import Image from 'next/image';

export default function HeaderLogo() {
  return (
    <div className="flex items-center gap-3">
      <Image
        src="/vidmkr-icon.png"
        alt="Vidmkr logo"
        width={48}
        height={48}
        priority
      />
      <span className="text-lg font-semibold">Vidmkr.ai</span>
    </div>
  );
}
