export const site = {
  name: "SafePDFDesk",
  domain: "SafePDFDesk.com",
  email: "support@safepdfdesk.com",
  promise: "100% Private. Files never leave your browser.",
};

export const tools = [
  { title: "Compress PDF", path: "/compress-pdf", description: "Shrink PDF size while keeping pages clear.", icon: "FileDown" },
  { title: "Merge PDF", path: "/merge-pdf", description: "Combine multiple documents in your chosen order.", icon: "Files" },
  { title: "Split PDF", path: "/split-pdf", description: "Separate pages into smaller PDF files.", icon: "Scissors" },
  { title: "JPG to PDF", path: "/jpg-to-pdf", description: "Turn your images into a shareable PDF.", icon: "Image" },
  { title: "PDF to JPG", path: "/pdf-to-jpg", description: "Export PDF pages as image files.", icon: "Images" },
  { title: "Organize PDF", path: "/organize-pdf", description: "Reorder or remove pages from a document.", icon: "GalleryHorizontal" },
  { title: "Rotate PDF", path: "/rotate-pdf", description: "Correct page orientation in seconds.", icon: "RotateCw" },
  { title: "Add Page Numbers", path: "/add-page-numbers-pdf", description: "Number pages for easier navigation.", icon: "ListOrdered" },
  { title: "Watermark PDF", path: "/watermark-pdf", description: "Mark pages with a clear text watermark.", icon: "Stamp" },
  { title: "Sign PDF", path: "/sign-pdf", description: "Add your signature to a PDF document.", icon: "FileSignature" },
];

export const toolContent: Record<string, { title: string; meta: string; h1: string; subtitle: string }> = {
  "/compress-pdf": { title: "Compress PDF", meta: "Reduce PDF file size privately in your browser.", h1: "Compress PDF", subtitle: "Make a PDF smaller without sending it anywhere." },
  "/merge-pdf": { title: "Merge PDF", meta: "Combine PDF files locally in your browser with SafePDFDesk.", h1: "Merge PDF files", subtitle: "Bring documents together in the order you choose. Private, simple, and right in your browser." },
  "/split-pdf": { title: "Split PDF", meta: "Split PDF documents privately in your browser.", h1: "Split PDF", subtitle: "Separate a PDF into the pages you need." },
  "/jpg-to-pdf": { title: "JPG to PDF", meta: "Convert JPG images into PDF locally in your browser.", h1: "JPG to PDF", subtitle: "Turn your images into a clean PDF, without uploads." },
  "/pdf-to-jpg": { title: "PDF to JPG", meta: "Convert PDF pages to JPG locally in your browser.", h1: "PDF to JPG", subtitle: "Get image files from your PDF right on your device." },
  "/organize-pdf": { title: "Organize PDF", meta: "Organize PDF pages locally and privately.", h1: "Organize PDF", subtitle: "Put pages in the right order and make your document flow." },
  "/rotate-pdf": { title: "Rotate PDF", meta: "Rotate PDF pages in your browser, privately.", h1: "Rotate PDF", subtitle: "Fix sideways pages without uploading your file." },
  "/add-page-numbers-pdf": { title: "Add Page Numbers to PDF", meta: "Add page numbers to a PDF privately in your browser.", h1: "Add page numbers", subtitle: "Make long documents easier to navigate." },
  "/watermark-pdf": { title: "Watermark PDF", meta: "Add a watermark to PDF files locally.", h1: "Watermark PDF", subtitle: "Label your document with a watermark, privately." },
  "/sign-pdf": { title: "Sign PDF", meta: "Sign PDF files locally in your browser.", h1: "Sign PDF", subtitle: "Add a signature to a PDF on your own device." },
};
