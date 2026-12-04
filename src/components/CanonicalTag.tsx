import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function CanonicalTag() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname === "/" ? "" : pathname.replace(/\/+$/, "");
    const canonicalUrl = `https://safepdfdesk.com${cleanPath}`;

    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", canonicalUrl);
  }, [pathname]);

  return null;
}
