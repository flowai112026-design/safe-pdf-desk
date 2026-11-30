import { Link } from "react-router-dom";
import { BLOG_POSTS } from "../data/blogPosts";

export default function BlogIndex() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SafePDFDesk Blog</h1>
          <p className="mt-2 text-sm opacity-80">
            Practical guides on browser-based PDF editing, privacy, and document workflows.
          </p>
        </div>
        <Link to="/edit-pdf" className="rounded-lg border px-4 py-2 text-sm font-medium">
          Try Edit PDF
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {BLOG_POSTS.map((post) => (
          <article key={post.slug} className="rounded-xl border p-6">
            <div className="text-xs opacity-70">
              {post.category} • {post.date} • {post.readTime}
            </div>
            <h2 className="mt-2 text-xl font-semibold">
              <Link to={`/blog/${post.slug}`} className="hover:underline">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm opacity-85">{post.description}</p>
            <div className="mt-4 flex items-center gap-4 text-sm font-medium">
              <Link to={`/blog/${post.slug}`} className="underline">
                Read article
              </Link>
              <Link to={post.ctaHref} className="underline">
                {post.ctaLabel}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
