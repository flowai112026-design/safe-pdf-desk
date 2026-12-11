import { useEffect, useRef, useState } from 'react';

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

export function SidebarSkyscraper({ className = '' }: { className?: string }) {
  return (
    <aside className={`hidden xl:flex flex-col items-center shrink-0 w-[160px] ${className}`}>
      <div className="sticky top-24">
        <AdsterraBanner
          adKey="5acfb60c50108d9d7f58a83dcca57926"
          width={160}
          height={600}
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
