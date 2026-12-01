export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: "Guides" | "Privacy" | "Tutorials";
  date: string;
  readTime: string;
  ctaLabel: string;
  ctaHref: string;
  staticHtmlPath?: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "best-free-pdf-tools-2027",
    title: "5 Best Free PDF Tools in 2027: Tested for Privacy, Speed & Zero Paywalls",
    description:
      "Compare the 5 best free PDF tools in 2027 tested for privacy, speed, and zero paywalls with browser-local tools and no sign-up.",
    category: "Guides",
    date: "2027",
    readTime: "8 min read",
    ctaLabel: "Open Free Edit PDF Tool",
    ctaHref: "/free-pdf-editor",
    staticHtmlPath: "/blog/best-free-pdf-tools-2027/index.html"
  }
];
