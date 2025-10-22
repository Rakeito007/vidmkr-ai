import Image from 'next/image';

export default function HomePage() {
  return (
    <main className="max-w-5xl mx-auto p-6">
      <div className="flex items-center gap-3">
        <Image src="/vidmkr-icon.png" alt="Vidmkr logo" width={64} height={64} priority />
        <h1 className="text-2xl font-bold">Vidmkr.ai</h1>
      </div>
      {/* rest of your page */}
    </main>
  );
}
