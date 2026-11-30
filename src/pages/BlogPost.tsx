import { useEffect } from "react";

export default function BlogPostPage() {
  useEffect(() => {
    window.location.replace("/blog/index.html");
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-sm">
      Opening <a href="/blog/index.html" className="underline">SafePDFDesk Blog</a>...
    </main>
  );
}
