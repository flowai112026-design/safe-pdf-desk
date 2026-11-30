import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { BLOG_POSTS } from "../data/blogPosts";

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((item) => item.slug === slug) ?? BLOG_POSTS[0];

  useEffect(() => {
    document.title = `${post.title} | SafePDFDesk`;
  }, [post]);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link to="/blog" className="text-sm underline">
        ← Back to Blog
      </Link>
      <div className="mt-4 text-xs opacity-70">
        {post.category} • {post.date} • {post.readTime}
      </div>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{post.title}</h1>
      <p className="mt-3 text-base opacity-85">{post.description}</p>

      <div className="mt-6 rounded-xl border p-4">
        <Link to={post.ctaHref} className="font-semibold underline">
          {post.ctaLabel} →
        </Link>
      </div>

      <div className="mt-8 space-y-4 leading-7">
        {post.content.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
