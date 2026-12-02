import { ExternalLink } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#24120B]/15 bg-[#24120B] py-12 text-[#FFF8EE]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="max-w-xl">
          <div className="flex items-center gap-3">
            <img
              src="/assets/brand/bisconni-logo.webp"
              alt="Bisconni"
              className="h-6 w-auto object-contain"
            />
            <span className="font-display text-2xl font-bold tracking-tight">COCOMO</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#E8CFC0]">
            An interactive 3D product concept celebrating Bisconni Cocomo—crafted as a web
            motion &amp; WebGL portfolio showcase. Not an official Bisconni-operated website;
            Cocomo and Bisconni trademarks and packaging belong to{' '}
            <a
              href="https://www.bisconni.com/our-brands/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white"
            >
              Ismail Industries Limited
            </a>
            .
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 md:items-end">
          <a
            href="https://www.digiformation.co.uk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#F7C927]/40 bg-[#F7C927]/12 px-5 py-2.5 text-sm font-bold text-[#F7C927] transition hover:bg-[#F7C927] hover:text-[#24120B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C927]"
          >
            <span>Made by DigiFormation</span>
            <ExternalLink className="h-4 w-4" />
          </a>
          <span className="text-[11px] font-medium text-[#E8CFC0]/75">
            https://www.digiformation.co.uk · Demo showcase only
          </span>
        </div>
      </div>
    </footer>
  );
}
