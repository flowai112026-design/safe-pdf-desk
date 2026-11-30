import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BLOG_POSTS } from "../data/blogPosts";

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((item) => item.slug === slug) ?? BLOG_POSTS[0];
  const [frameHeight, setFrameHeight] = useState(5200);

  if (post.staticHtmlPath) {
    return (
      <div className="w-full bg-[#FAF8F3]">
        <iframe
          src={post.staticHtmlPath}
          title={post.title}
          style={{ width: "100%", height: `${frameHeight}px`, border: "none", display: "block" }}
          onLoad={(e) => {
            try {
              const doc = e.currentTarget.contentDocument;
              if (doc?.body?.scrollHeight) {
                setFrameHeight(doc.body.scrollHeight + 40);
              }
            } catch {
              setFrameHeight(5200);
            }
          }}
        />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link to="/blog" className="text-sm underline">
        ← Back to Blog
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{post.title}</h1>
      <p className="mt-3">{post.description}</p>
    </article>
  );
}
