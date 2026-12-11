import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';

export const SMARTLINK_URL = 'https://araplhn.org/4/e785265f54bcdc6dcd163c061bf5fec8';

interface AdsterraBannerProps {
  adKey: string;
  width: number;
  height: number;
  className?: string;
}

export function AdsterraBanner({
  adKey,
  width,
  height,
  className = '',
}: AdsterraBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';

    const iframe = document.createElement('iframe');
    iframe.width = `${width}`;
    iframe.height = `${height}`;
    iframe.style.border = 'none';
    iframe.style.overflow = 'hidden';
    iframe.scrolling = 'no';
    iframe.title = `Advertisement ${width}x${height}`;

    container.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html>
          <body style="margin:0;padding:0;background:transparent;display:flex;justify-content:center;align-items:center;">
            <script>
              atOptions = {
                'key' : '${adKey}',
                'format' : 'iframe',
                'height' : ${height},
                'width' : ${width},
                'params' : {}
              };
            </script>
            <script data-cfasync="false" src="https://bauval.org/22/${adKey}"></script>
          </body>
        </html>
      `);
      doc.close();
    }
  }, [adKey, width, height]);

  return (
    <div
      ref={containerRef}
      style={{ minWidth: width, minHeight: height }}
      className={`flex items-center justify-center overflow-hidden ${className}`}
    />
  );
}

export function ResponsiveLeaderboard({ className = '' }: { className?: string }) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <div className={`w-full flex justify-center my-4 ${className}`}>
      {isMobile ? (
        <AdsterraBanner
          adKey="fc447b105a3ba0692ca840f3dfeafa8f"
          width={320}
          height={50}
        />
      ) : (
        <AdsterraBanner
          adKey="ff7ec4fef443f4135b51793e9c6ceb6e"
          width={728}
          height={90}
        />
      )}
    </div>
  );
}

export function CompactBanner468({ className = '' }: { className?: string }) {
  return (
    <div className={`hidden sm:flex w-full justify-center my-4 ${className}`}>
      <AdsterraBanner
        adKey="7e6757a1d871e87d2528d52fd170bf5a"
        width={468}
        height={60}
      />
    </div>
  );
}

export function SidebarSkyscraper({ className = '' }: { className?: string }) {
  return (
    <aside className={`hidden xl:flex flex-col items-center gap-6 shrink-0 w-[160px] ${className}`}>
      <div className="sticky top-24 flex flex-col items-center gap-6">
        <AdsterraBanner
          adKey="5acfb60c50108d9d7f58a83dcca57926"
          width={160}
          height={600}
        />
        <AdsterraBanner
          adKey="9f3588db283b55441498c31747156753"
          width={160}
          height={300}
        />
      </div>
    </aside>
  );
}

export function MediumRectangleAd({ className = '' }: { className?: string }) {
  return (
    <div className={`w-full flex justify-center my-6 ${className}`}>
      <AdsterraBanner
        adKey="9c6cb36318c4b9560cf10b4c341aa772"
        width={300}
        height={250}
      />
    </div>
  );
}

export function NativeBannerAd({ className = '' }: { className?: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    wrapper.innerHTML = '';

    const container = document.createElement('div');
    container.id = 'container-d60bae48047730b9cc03758043545a4b';

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = 'https://bauval.org/21/d60bae48047730b9cc03758043545a4b';

    wrapper.appendChild(container);
    wrapper.appendChild(script);
  }, []);

  return (
    <div className={`mx-auto my-6 w-full max-w-5xl px-4 ${className}`}>
      <div ref={wrapperRef} />
    </div>
  );
}

export function SmartlinkButton({
  label = 'Sponsored Offer',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <a
      href={SMARTLINK_URL}
      target="_blank"
      rel="nofollow noopener noreferrer sponsored"
      className={`inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-900 shadow-sm transition hover:bg-amber-100 ${className}`}
    >
      <span>{label}</span>
      <ExternalLink size={15} />
    </a>
  );
}
