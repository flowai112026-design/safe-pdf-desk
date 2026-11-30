import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { BLOG_POSTS } from "../data/blogPosts";

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((item) => item.slug === slug) ?? BLOG_POSTS[0];
  const targetUrl = post.staticHtmlPath ?? "/blog/best-free-pdf-tools-2027/index.html";

  useEffect(() => {
    window.location.replace(targetUrl);
  }, [targetUrl]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-sm">
      Opening <a href={targetUrl} className="underline">{post.title}</a>...
    </main>
  );
}
