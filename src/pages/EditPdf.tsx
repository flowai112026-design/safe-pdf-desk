import { useEffect, useRef, useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Check, Download, Highlighter, ImagePlus, LoaderCircle, MousePointer2, AlignLeft, AlignCenter, AlignRight, Move, Pen, RotateCcw, Square, Trash2, Type, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FileDropzone } from "@/components/FileDropzone";
import { ToolLayout } from "@/components/ToolLayout";
import { toolContent } from "@/config/site";
import { pdfjsLib } from "@/lib/pdfjs";

type Point = { x: number; y: number };
type PdfFont = "Helvetica" | "TimesRoman" | "Courier";
type Mark = { id: string; page: number; kind: string; x: number; y: number; w: number; h: number; text?: string; color?: string; size?: number; font?: PdfFont; bold?: boolean; italic?: boolean; underline?: boolean; align?: "left" | "center" | "right"; opacity?: number; points?: Point[]; data?: string };
type Gesture = { type: "create" | "move" | "resize"; id: string; origin: Point; bounds: DOMRect; initial?: Pick<Mark, "x" | "y" | "w" | "h">; edge?: string };
const resizeHandles: Record<string, string> = {
  nw: "left-0 top-0 cursor-nwse-resize", n: "left-1/2 top-0 -translate-x-1/2 cursor-ns-resize", ne: "right-0 top-0 cursor-nesw-resize",
  e: "right-0 top-1/2 -translate-y-1/2 cursor-ew-resize", se: "bottom-0 right-0 cursor-nwse-resize", s: "bottom-0 left-1/2 -translate-x-1/2 cursor-ns-resize",
  sw: "bottom-0 left-0 cursor-nesw-resize", w: "left-0 top-1/2 -translate-y-1/2 cursor-ew-resize",
};
const toolButtons: [string, string, LucideIcon][] = [["select", "Select", MousePointer2], ["text", "Add Text", Type], ["white", "Whiteout", Square], ["black", "Blackout", Square], ["check", "Check", Check], ["cross", "Cross", X], ["highlight", "Highlight", Highlighter], ["pen", "Freehand", Pen], ["image", "Add Image", ImagePlus]];
const guide = [
  { heading: "How to use this free online PDF editor", body: "SafePDFDesk's free PDF editor runs in your browser and keeps the document on your device. Choose a PDF and use the page thumbnails to reach the page that needs attention. Select Add Text, enter a note or correction, then click on the page to place it. The editor saves a separate copy, leaving your original unchanged. This is useful for adding a short label, annotating a draft, or marking a form for review without installing software or sending its contents to a remote processing server. Keep the original until you have checked the edited copy." },
  { heading: "Add text and auto-match font size", body: "The Auto-Match Font & Size option examines nearby text information from the PDF and estimates a common font category and point size. It can identify broad categories such as sans-serif, serif, or monospace and report a suggestion like Helvetica at 11 points. Font matching remains approximate because PDFs may embed custom or subsetted fonts. Review new text at normal zoom and adjust the size and color to suit the surrounding material. Short additions usually fit better than lengthy replacement paragraphs. Placing the text carefully helps maintain a clean page layout." },
  { heading: "Whiteout, blackout, highlights, and stamps", body: "Whiteout places a solid white box over a visible typo or obsolete mark, while Blackout creates a black visual cover. These are presentation overlays, not secure redaction: original text beneath the box may remain extractable. Use a trusted content-removal redaction workflow for confidential information and verify the result. Add a checkmark or cross stamp to indicate review status. Highlight emphasizes a passage with translucent color, and freehand drawing lets you underline, circle, or point out a detail. Select placed items to move them or delete them before saving." },
  { heading: "Place images and signatures", body: "Use Add Image / Signature to select a local PNG or JPEG and place it on the page. You might add a logo or a signature image when you have permission to use it. Position the image so that it does not cover dates, instructions, or other important content. For formal electronic signing, follow the recipient's requirements: a picture of a signature does not provide identity verification, tamper evidence, or an audit trail. A dedicated signing platform may be needed for regulated or legally significant transactions." },
  { heading: "Save privately and verify your PDF", body: "When your edits look right, choose Save & Download PDF. PDF.js renders the selected page in your browser; pdf-lib composes the placed objects into a copy of the original. The completed document downloads directly to your device. No PDF upload is required. Open the exported file in your usual reader and inspect every edited page. Overlays do not rewrite original text objects, and advanced features such as forms, bookmarks, links, or existing signatures may need extra review. Keep the source file until you confirm that the output is correct. Large files may need more memory and processing time." },
  { heading: "A browser-based editor for everyday PDF tasks", body: "This free PDF editor is designed for visible annotations and light corrections, not full desktop publishing. It can add text, visual covers, highlights, marks, and images, but it does not reflow the underlying document text. Local processing reduces file transfers: the browser reads the PDF from your device and creates the result locally. The website must load first, and your device security still matters. Use an up-to-date browser and avoid shared computers for sensitive papers. For secure redaction, certificate-based signatures, or precise reconstruction of complex layouts, use a specialized workflow. For everyday edits, the workspace offers a fast way to edit PDF pages online while keeping the source private." },
  { heading: "A practical checklist before sharing", body: "Use the page sidebar to review every page you changed, not only the first visible page. Check that new text uses a readable size, stamps are placed beside the intended item, and images do not hide important information. If you covered text, remember that a visual whiteout is not permanent deletion. Save a copy with a clear filename so you can distinguish the edited document from the original. If the document is part of a business, legal, or educational process, confirm that the recipient accepts an annotated PDF and that your chosen method follows their instructions. These small checks help keep edits understandable and prevent an accidental overlay from obscuring a key detail. Since the operation is local, a long document may take longer on older phones or computers; wait for page rendering and the download to finish before closing the tab." },
];
const faqs = [
  { question: "Are my PDF files uploaded?", answer: "No. The browser reads, renders, and edits the file locally. SafePDFDesk does not receive the PDF contents." },
  { question: "Can this editor modify existing text?", answer: "It places new text and visual annotation objects over the page. It does not directly rewrite or reflow existing PDF text." },
  { question: "Does whiteout securely remove text?", answer: "No. Whiteout and blackout are visual covers. Underlying content may remain in the PDF; use a dedicated redaction process for sensitive data." },
  { question: "How accurate is Auto-Match?", answer: "It estimates size and broad font category from nearby PDF text. Custom or embedded fonts may not match exactly." },
  { question: "Will my original document change?", answer: "No. The editor downloads a separate edited copy and leaves the original file unchanged." },
];
const pdfData = async (file: File) => new Uint8Array((await file.arrayBuffer()).slice(0));
const colorValue = (hex: string) => rgb(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);
const safeWinAnsiText = (value: string) => value.replace(/[^\x20-\x7E\n\r\t]/g, "?");

export default function EditPdf() {
  const data = toolContent["/free-pdf-editor"];
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [undo, setUndo] = useState<Mark[][]>([]);
  const [tool, setTool] = useState("select");
  const [selected, setSelected] = useState("");
  const [editingTextId, setEditingTextId] = useState("");
  const [text, setText] = useState("New text");
  const [auto, setAuto] = useState(true);
  const [size, setSize] = useState(14);
  const [font, setFont] = useState<PdfFont>("Helvetica"); const [bold, setBold] = useState(false); const [italic, setItalic] = useState(false); const [underline, setUnderline] = useState(false); const [align, setAlign] = useState<"left" | "center" | "right">("left");
  const [matched, setMatched] = useState("");
  const [color, setColor] = useState("#111827");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [renderWidth, setRenderWidth] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const textInput = useRef<HTMLTextAreaElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const drawing = useRef(false);

  useEffect(() => {
    if (editingTextId) { const id = requestAnimationFrame(() => textInput.current?.focus()); return () => cancelAnimationFrame(id); }
  }, [editingTextId]);

  useEffect(() => {
    document.title = data.seoTitle;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.setAttribute("name", "description"); document.head.appendChild(meta); }
    meta.setAttribute("content", data.meta);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.setAttribute("rel", "canonical"); document.head.appendChild(canonical); }
    canonical.setAttribute("href", "https://safepdfdesk.com/free-pdf-editor");
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.editPdf = "true";
    script.textContent = JSON.stringify([
      { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "SafePDFDesk Free Online PDF Editor", applicationCategory: "UtilitiesApplication", operatingSystem: "Any modern browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: data.meta, url: "https://safepdfdesk.com/free-pdf-editor" },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(f => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) },
    ]);
    document.head.appendChild(script);
    return () => script.remove();
  }, [data.meta, data.seoTitle]);

  useEffect(() => {
    if (!file || !canvas.current) return;
    let active = true;
    let task: { cancel: () => void; promise: Promise<unknown> } | undefined;
    pdfData(file).then(data => pdfjsLib.getDocument({ data }).promise).then(doc => doc.getPage(page)).then(async pdfPage => {
      if (!active || !canvas.current) return;
      const viewport = pdfPage.getViewport({ scale: 1.25 * zoom });
      const pageCanvas = canvas.current;
      pageCanvas.width = viewport.width;
      pageCanvas.height = viewport.height;
      setRenderWidth(viewport.width);
      task = pdfPage.render({ canvas: pageCanvas, canvasContext: pageCanvas.getContext("2d")!, viewport });
      await task.promise;
    }).catch(err => {
      if (active) {
        console.error("PDF page render failed:", err);
        setError(`Render error: ${err instanceof Error ? err.message : String(err)}`);
      }
    });
    return () => { active = false; task?.cancel(); };
  }, [file, page, zoom]);

  const load = (next: File[]) => {
    const nextFile = next[0];
    if (!nextFile) { setFile(null); setMarks([]); setPages(0); return; }
    setFile(nextFile); setMarks([]); setUndo([]); setPage(1); setError("");
    pdfData(nextFile).then(data => pdfjsLib.getDocument({ data }).promise).then(doc => setPages(doc.numPages)).catch(() => setError("Could not open this PDF. Choose a valid, unlocked PDF."));
  };
  const position = (event: React.PointerEvent) => {
    const bounds = canvas.current!.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)), y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)) };
  };
  const add = (kind: string, point: Point, extra: Partial<Mark> = {}) => {
    setUndo(history => [...history, marks]);
    const mark: Mark = { id: crypto.randomUUID(), page, kind, x: point.x, y: point.y, w: kind === "text" ? .28 : .06, h: kind === "text" ? .045 : .05, color, ...extra };
    setMarks(current => [...current, mark]); setSelected(mark.id);
    return mark.id;
  };
  const beginMove = (event: React.PointerEvent, mark: Mark) => {
    event.stopPropagation();
    setSelected(mark.id);
    gesture.current = { type: "move", id: mark.id, origin: position(event), bounds: canvas.current!.getBoundingClientRect(), initial: { x: mark.x, y: mark.y, w: mark.w, h: mark.h } };
    stage.current?.setPointerCapture(event.pointerId);
  };
  const beginResize = (event: React.PointerEvent<HTMLButtonElement>, mark: Mark, edge: string) => {
    event.stopPropagation();
    setSelected(mark.id);
    gesture.current = { type: "resize", id: mark.id, edge, origin: position(event), bounds: canvas.current!.getBoundingClientRect(), initial: { x: mark.x, y: mark.y, w: mark.w, h: mark.h } };
    stage.current?.setPointerCapture(event.pointerId);
  };
  const updateMark = (id: string, updates: Partial<Mark>) => setMarks(current => current.map(mark => mark.id === id ? { ...mark, ...updates } : mark));
  const matchTextStyle = async (id: string, point: Point) => {
    try {
      if (!file || !canvas.current) throw new Error("Canvas is not ready");
      const pdf = await pdfjsLib.getDocument({ data: await pdfData(file) }).promise;
      const pdfPage = await pdf.getPage(page);
      const content = await pdfPage.getTextContent();
      const viewport = pdfPage.getViewport({ scale: 1.25 * zoom });
      const clickX = point.x * viewport.width;
      const clickY = point.y * viewport.height;
      const nearby = content.items.filter((item): item is typeof item & { str: string; transform: number[]; fontName: string } => "str" in item && "transform" in item && !!item.str.trim()).sort((a, b) => {
        const ax = a.transform[4] * 1.25 * zoom, ay = viewport.height - a.transform[5] * 1.25 * zoom;
        const bx = b.transform[4] * 1.25 * zoom, by = viewport.height - b.transform[5] * 1.25 * zoom;
        return Math.hypot(ax - clickX, ay - clickY) - Math.hypot(bx - clickX, by - clickY);
      })[0];
      if (!nearby || Math.hypot(nearby.transform[4] * 1.25 * zoom - clickX, viewport.height - nearby.transform[5] * 1.25 * zoom - clickY) > 80) throw new Error("No nearby text");
      let matchedFont: PdfFont = "Helvetica", matchedSize = 14;
      if (nearby) {
        const family = nearby.fontName.toLowerCase();
        matchedFont = family.includes("mono") || family.includes("courier") ? "Courier" : family.includes("serif") || family.includes("times") ? "TimesRoman" : "Helvetica";
        matchedSize = Math.max(7, Math.min(48, Math.round(Math.abs(nearby.transform[3]) || 14)));
      }
      const ctx = canvas.current.getContext("2d", { willReadFrequently: true });
      const px = Math.min(canvas.current.width - 1, Math.max(0, Math.round(point.x * canvas.current.width)));
      const py = Math.min(canvas.current.height - 1, Math.max(0, Math.round(point.y * canvas.current.height)));
      const pixel = ctx?.getImageData(px, py, 1, 1).data;
      const isNearWhite = !pixel || pixel[3] === 0 || (pixel[0] > 215 && pixel[1] > 215 && pixel[2] > 215); const matchedColor = isNearWhite ? "#111827" : `#${[pixel[0], pixel[1], pixel[2]].map(value => value.toString(16).padStart(2, "0")).join("")}`;
      setFont(matchedFont); setSize(matchedSize); setColor(matchedColor);
      updateMark(id, { font: matchedFont, size: matchedSize, color: matchedColor });
      setMatched(`Matched: ${matchedFont} • ${matchedSize}pt`);
    } catch {
      setFont("Helvetica"); setSize(14); setColor("#111827");
      updateMark(id, { font: "Helvetica", size: 14, color: "#111827" });
      setMatched("Matched: Helvetica • 14pt");
    }
  };
  const pointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!file || !canvas.current) return;
    const point = position(event);
    if (tool === "white" || tool === "black") {
      const id = crypto.randomUUID();
      setUndo(history => [...history, marks]);
      setMarks(current => [...current, { id, page, kind: tool, x: point.x, y: point.y, w: 0, h: 0, color: tool === "white" ? "#ffffff" : "#000000" }]);
      setSelected(id);
      gesture.current = { type: "create", id, origin: point, bounds: canvas.current.getBoundingClientRect() };
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }
    if (tool === "select") {
      const hit = [...marks].reverse().find(mark => mark.page === page && point.x >= mark.x && point.x <= mark.x + mark.w && point.y >= mark.y && point.y <= mark.y + mark.h);
      if (hit) beginMove(event, hit); else setSelected("");
      return;
    }
    if (editingTextId) { const active = marks.find(m => m.id === editingTextId); if (active && !(active.text || "").trim()) deleteMark(editingTextId); setEditingTextId(""); if (tool === "text") return; } if (tool === "text") {
      setFont("Helvetica"); setSize(14); setColor("#111827"); setMatched("");
      const id = add("text", point, { text: "", size: 14, font: "Helvetica", bold, italic, underline, align, color: "#111827", w: .28, h: .06 });
      setEditingTextId(id);
      if (auto) void matchTextStyle(id, point);
    } else if (tool === "check" || tool === "cross") add(tool, point);
    else if (tool === "image") imageInput.current?.click();
    else if (tool === "highlight" || tool === "pen") {
      drawing.current = true; event.currentTarget.setPointerCapture(event.pointerId);
      add(tool, point, { w: 0, h: 0, opacity: tool === "highlight" ? .34 : 1, size: 4, points: [point] });
    }
  };
  const pointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    if (current) {
      const point = position(event), dx = point.x - current.origin.x, dy = point.y - current.origin.y;
      setMarks(all => all.map(mark => {
        if (mark.id !== current.id) return mark;
        if (current.type === "create") return { ...mark, x: Math.min(current.origin.x, point.x), y: Math.min(current.origin.y, point.y), w: Math.abs(dx), h: Math.abs(dy) };
        const initial = current.initial!;
        if (current.type === "move") return { ...mark, x: Math.max(0, Math.min(1 - initial.w, initial.x + dx)), y: Math.max(0, Math.min(1 - initial.h, initial.y + dy)) };
        let { x, y, w, h } = initial;
        if (current.edge!.includes("e")) w = Math.max(.015, Math.min(1 - x, initial.w + dx));
        if (current.edge!.includes("w")) { const right = initial.x + initial.w; x = Math.max(0, Math.min(right - .015, initial.x + dx)); w = right - x; }
        if (current.edge!.includes("s")) h = Math.max(.01, Math.min(1 - y, initial.h + dy));
        if (current.edge!.includes("n")) { const bottom = initial.y + initial.h; y = Math.max(0, Math.min(bottom - .01, initial.y + dy)); h = bottom - y; }
        return { ...mark, x, y, w, h };
      }));
      return;
    }
    if (!drawing.current) return;
    const point = position(event);
    setMarks(all => {
      const last = all.at(-1);
      return last && last.page === page && last.kind === tool ? all.map((mark, index) => index === all.length - 1 ? { ...mark, points: [...(mark.points || []), point] } : mark) : all;
    });
  };
  const finishGesture = () => {
    const current = gesture.current;
    if (current?.type === "create") {
      const minWidth = Math.min(1, 120 / current.bounds.width), minHeight = Math.min(1, 28 / current.bounds.height);
      setMarks(all => all.map(mark => {
        if (mark.id !== current.id) return mark;
        const tap = mark.w * current.bounds.width < 3 && mark.h * current.bounds.height < 3;
        const w = tap ? minWidth : mark.w, h = tap ? minHeight : mark.h;
        return { ...mark, w, h, x: Math.max(0, Math.min(mark.x, 1 - w)), y: Math.max(0, Math.min(mark.y, 1 - h)) };
      }));
    }
    gesture.current = null; drawing.current = false;
  };

  const save = async () => {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer()), pdfPages = doc.getPages();
      const fonts = { Helvetica: await doc.embedFont(StandardFonts.Helvetica), HelveticaBold: await doc.embedFont(StandardFonts.HelveticaBold), HelveticaItalic: await doc.embedFont(StandardFonts.HelveticaOblique), HelveticaBoldItalic: await doc.embedFont(StandardFonts.HelveticaBoldOblique), TimesRoman: await doc.embedFont(StandardFonts.TimesRoman), TimesRomanBold: await doc.embedFont(StandardFonts.TimesRomanBold), TimesRomanItalic: await doc.embedFont(StandardFonts.TimesRomanItalic), TimesRomanBoldItalic: await doc.embedFont(StandardFonts.TimesRomanBoldItalic), Courier: await doc.embedFont(StandardFonts.Courier), CourierBold: await doc.embedFont(StandardFonts.CourierBold), CourierItalic: await doc.embedFont(StandardFonts.CourierOblique), CourierBoldItalic: await doc.embedFont(StandardFonts.CourierBoldOblique) };
      const orderedMarks = [...marks].sort((a, b) => ((a.kind === "white" || a.kind === "black") ? 0 : a.kind === "text" ? 2 : 1) - ((b.kind === "white" || b.kind === "black") ? 0 : b.kind === "text" ? 2 : 1)); for (const mark of orderedMarks) {
        const target = pdfPages[mark.page - 1], { width, height } = target.getSize();
        const x = mark.x * width, y = height - mark.y * height - (mark.size || 14), w = mark.w * width, h = mark.h * height, ink = colorValue(mark.color || "#1d4ed8");
        if (mark.kind === "white" || mark.kind === "black") target.drawRectangle({ x, y: height - (mark.y + mark.h) * height, width: w || width * .18, height: h || height * .05, color: mark.kind === "white" ? rgb(1, 1, 1) : rgb(0, 0, 0) });
        else if (mark.kind === "text") { const sz = mark.size || 14; const base = mark.font || "Helvetica"; const key = `${base}${mark.bold ? "Bold" : ""}${mark.italic ? "Italic" : ""}` as keyof typeof fonts; const activeFont = fonts[key] || fonts[base]; const boxW = Math.max(w, 40); safeWinAnsiText(mark.text || "").split(/\r?\n/).forEach((line, idx) => { const lw = activeFont.widthOfTextAtSize(line, sz); const dx = mark.align === "center" ? Math.max(0, (boxW - lw) / 2) : mark.align === "right" ? Math.max(0, boxW - lw) : 0; const ly = y - idx * (sz * 1.25); target.drawText(line, { x: x + dx, y: ly, size: sz, font: activeFont, color: ink }); if (mark.underline && lw > 0) target.drawLine({ start: { x: x + dx, y: ly - 2 }, end: { x: x + dx + lw, y: ly - 2 }, thickness: Math.max(0.8, sz * 0.07), color: ink }); }); }
        else if (mark.kind === "check" || mark.kind === "cross") target.drawText(mark.kind === "check" ? "âœ“" : "Ã—", { x, y, size: Math.max(18, w), font: fonts.Helvetica, color: ink });
        else if (mark.kind === "image" && mark.data) { const image = mark.data.includes("png") ? await doc.embedPng(mark.data) : await doc.embedJpg(mark.data); target.drawImage(image, { x, y: height - (mark.y + mark.h) * height, width: w, height: h }); }
        else if ((mark.kind === "pen" || mark.kind === "highlight") && mark.points) for (let i = 1; i < mark.points.length; i++) target.drawLine({ start: { x: mark.points[i - 1].x * width, y: height - mark.points[i - 1].y * height }, end: { x: mark.points[i].x * width, y: height - mark.points[i].y * height }, thickness: (mark.size || 4) / 1.25, color: ink, opacity: mark.opacity ?? 1 });
      }
      const url = URL.createObjectURL(new Blob([await doc.save()], { type: "application/pdf" })), anchor = document.createElement("a");
      anchor.href = url; anchor.download = "edited-safepdfdesk.pdf"; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setError("Could not save the PDF. Check that it is unlocked and try again."); }
    finally { setBusy(false); }
  };
  const deleteMark = (id: string) => { setUndo(history => [...history, marks]); setMarks(all => all.filter(mark => mark.id !== id)); setSelected(""); };
  const finishTextEditing = (id: string, value: string) => {
    updateMark(id, { text: value });
    if (!value.trim()) deleteMark(id);
    setEditingTextId("");
  };

  return <ToolLayout title={data.title} seoTitle={data.seoTitle} metaDescription={data.meta} h1={data.h1} subtitle={data.subtitle} guideSections={guide} faqs={faqs}>
    <div className="space-y-4">
      {!file ? <div className="max-w-2xl"><FileDropzone files={[]} onFilesChange={next => { const chosen = next[0]; if (!chosen) return; setFile(chosen); setMarks([]); setUndo([]); setPage(1); setError(""); pdfData(chosen).then(data => pdfjsLib.getDocument({ data }).promise).then(doc => setPages(doc.numPages)).catch(() => setError("Could not open this PDF. Choose a valid, unlocked PDF.")); }} multiple={false}/></div> : <>
        <div className="flex justify-between text-sm"><span className="font-semibold text-slate-700">{file.name} · {pages} pages</span><button onClick={() => { setFile(null); setMarks([]); setPages(0); }} className="rounded-lg border px-3 py-1.5">Choose another PDF</button></div>
        <div className="flex flex-wrap items-center gap-1 rounded-xl border bg-slate-50 p-2">{toolButtons.map(([id, label, Icon]) => <button key={id} onClick={() => { if (editingTextId) { const active = marks.find(m => m.id === editingTextId); if (active && !(active.text || "").trim()) deleteMark(editingTextId); setEditingTextId(""); } setTool(id); if (id === "text") setColor("#111827"); }} className={`inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs ${tool === id ? "bg-blue-600 text-white" : "hover:bg-white"}`}><Icon size={14}/>{label}</button>)}<button onClick={() => selected && deleteMark(selected)} disabled={!selected} className="px-2 text-xs text-red-600">Delete</button><button onClick={() => { setMarks(undo.at(-1) || []); setUndo(history => history.slice(0, -1)); }} disabled={!undo.length} className="rounded p-2 disabled:opacity-30"><RotateCcw size={14}/></button><button onClick={() => setZoom(.75)} className="px-2 text-xs">Fit Width</button>{[.75, 1, 1.25, 1.5, 1.75, 2].map(value => <button key={value} onClick={() => setZoom(value)} className={`rounded px-2 text-xs ${zoom === value ? "bg-blue-100 text-blue-700" : ""}`}>{value * 100}%</button>)}<button onClick={save} disabled={busy} className="ml-auto inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:bg-slate-300">{busy ? <LoaderCircle className="animate-spin" size={15}/> : <Download size={15}/>}Save & Download PDF</button></div>
        {(tool === "text" || marks.some(m => m.id === selected && m.kind === "text")) && <div className="flex flex-wrap items-center gap-3 rounded-lg bg-blue-50 p-3 text-sm"><span className="text-xs font-medium text-blue-800">Click anywhere on the page to type (double-click text to edit)</span><label className="flex items-center gap-2"><input type="checkbox" checked={auto} onChange={event => setAuto(event.target.checked)}/>Auto-Match Font & Size</label><label>Font <select value={font} onChange={event => { const v = event.target.value as PdfFont; setFont(v); if (selected) updateMark(selected, { font: v }); }} className="rounded border px-2 py-1"><option value="Helvetica">Helvetica</option><option value="TimesRoman">Times Roman</option><option value="Courier">Courier</option></select></label><label>Size <input type="number" min={6} max={96} value={size} onChange={event => { const v = Math.max(6, +event.target.value || 14); setSize(v); if (selected) updateMark(selected, { size: v }); }} className="w-16 rounded border px-1"/></label><div className="inline-flex overflow-hidden rounded-lg border bg-slate-200/80"><button type="button" title="Bold" onClick={() => { const v = !bold; setBold(v); if (selected) updateMark(selected, { bold: v }); }} className={`px-2.5 py-1 font-serif text-sm font-bold ${bold ? "bg-slate-400/70 text-slate-950" : "text-slate-700 hover:bg-slate-300/60"}`}>B</button><button type="button" title="Italic" onClick={() => { const v = !italic; setItalic(v); if (selected) updateMark(selected, { italic: v }); }} className={`px-2.5 py-1 font-serif text-sm italic ${italic ? "bg-slate-400/70 text-slate-950" : "text-slate-700 hover:bg-slate-300/60"}`}>I</button><button type="button" title="Underline" onClick={() => { const v = !underline; setUnderline(v); if (selected) updateMark(selected, { underline: v }); }} className={`px-2.5 py-1 font-serif text-sm underline ${underline ? "bg-slate-400/70 text-slate-950" : "text-slate-700 hover:bg-slate-300/60"}`}>U</button></div><div className="inline-flex overflow-hidden rounded-lg border bg-slate-200/80">{(["left", "center", "right"] as const).map(a => <button key={a} type="button" title={`Align ${a}`} onClick={() => { setAlign(a); if (selected) updateMark(selected, { align: a }); }} className={`px-2.5 py-1 text-xs font-medium ${align === a ? "bg-slate-400/70 text-slate-950" : "text-slate-700 hover:bg-slate-300/60"}`}>{a === "left" ? <AlignLeft size={14}/> : a === "center" ? <AlignCenter size={14}/> : <AlignRight size={14}/>}</button>)}</div><input type="color" value={color} onChange={event => { const v = event.target.value; setColor(v); if (selected) updateMark(selected, { color: v }); }}/>{matched && <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold">{matched}</span>}</div>}
        {(tool === "pen" || tool === "highlight") && <label className="text-sm">Pen color and highlight color <input type="color" value={color} onChange={event => setColor(event.target.value)}/></label>}
        <div className="flex min-h-[460px] overflow-hidden rounded-xl border bg-slate-100"><aside className="w-24 shrink-0 space-y-2 overflow-auto border-r bg-white p-2">{Array.from({ length: pages }, (_, index) => <Thumbnail key={index} file={file} n={index + 1} active={page === index + 1} onClick={() => setPage(index + 1)}/>)}</aside><div className="flex-1 overflow-auto p-4"><div ref={stage} className="relative mx-auto w-fit touch-none shadow-lg" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={finishGesture} onPointerCancel={finishGesture}><canvas ref={canvas} className="block h-auto bg-white"/><svg viewBox={`0 0 ${renderWidth} ${canvas.current?.height || renderWidth}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">{marks.filter(mark => mark.page === page && (mark.kind === "pen" || mark.kind === "highlight")).map(mark => <polyline key={mark.id} points={(mark.points || []).map(point => `${point.x * renderWidth},${point.y * (canvas.current?.height || renderWidth)}`).join(" ")} fill="none" stroke={mark.kind === "highlight" ? "#facc15" : mark.color} strokeOpacity={mark.opacity} strokeWidth={mark.size} strokeLinecap="round" strokeLinejoin="round"/>)}</svg><div className="pointer-events-none absolute inset-0">{marks.filter(mark => mark.page === page && mark.kind !== "pen" && mark.kind !== "highlight").map(mark => <div key={mark.id} data-mark-id={mark.id} onPointerDown={event => {
          if (mark.kind === "text" && editingTextId === mark.id) { event.stopPropagation(); return; }
          event.stopPropagation(); const hit = position(event); const bounds = canvas.current!.getBoundingClientRect(); gesture.current = { type: "move", id: mark.id, origin: hit, bounds, initial: { x: mark.x, y: mark.y, w: mark.w, h: mark.h } }; setSelected(mark.id); stage.current?.setPointerCapture(event.pointerId);
        }} className={`pointer-events-auto absolute cursor-grab touch-none active:cursor-grabbing ${selected === mark.id ? "ring-2 ring-blue-500" : ""}`} style={{ left: `${mark.x * 100}%`, top: `${mark.y * 100}%`, width: `${Math.max(mark.w * 100, 4)}%`, height: `${Math.max(mark.h * 100, 3)}%`, zIndex: mark.kind === "white" || mark.kind === "black" ? 10 : mark.kind === "text" ? 30 : 20, background: mark.kind === "white" ? "#fff" : mark.kind === "black" ? "#000" : undefined, color: mark.color, fontSize: `${mark.size || 22}px`, fontWeight: mark.bold ? 700 : 400, fontStyle: mark.italic ? "italic" : "normal", textDecoration: mark.underline ? "underline" : "none", textAlign: mark.align || "left" }}>{selected === mark.id && editingTextId !== mark.id && <div className="pointer-events-auto absolute -top-9 left-0 z-20 flex items-center gap-1 whitespace-nowrap rounded-full bg-slate-900 px-2 py-1 text-white shadow-lg"><span className="inline-flex items-center gap-1 px-1 text-[10px]"><Move size={11}/>Move</span><button type="button" aria-label="Delete selected annotation" onPointerDown={event => event.stopPropagation()} onClick={() => deleteMark(mark.id)} className="rounded-full p-1 hover:bg-slate-700"><Trash2 size={12}/></button></div>}{mark.kind === "text" && editingTextId === mark.id ? <textarea ref={textInput} value={mark.text || ""} placeholder="Type here" onPointerDown={event => event.stopPropagation()} onClick={event => event.stopPropagation()} onChange={event => updateMark(mark.id, { text: event.target.value })}  className="h-full min-h-[34px] w-full min-w-[120px] resize overflow-hidden border border-blue-400 bg-white/95 p-1 text-sm leading-tight text-slate-900 shadow-sm outline-none focus:ring-2 focus:ring-blue-300" style={{ fontFamily: mark.font === "TimesRoman" ? "serif" : mark.font === "Courier" ? "monospace" : "sans-serif", fontSize: `${mark.size || 14}px`, color: mark.color || "#111827", fontWeight: mark.bold ? 700 : 400, fontStyle: mark.italic ? "italic" : "normal", textDecoration: mark.underline ? "underline" : "none", textAlign: mark.align || "left" }}/> : mark.kind === "text" ? <div onDoubleClick={e => { e.stopPropagation(); setEditingTextId(mark.id); }} className="h-full w-full whitespace-pre-wrap break-words leading-tight">{mark.text}</div> : mark.kind === "check" ? "âœ“" : mark.kind === "cross" ? "Ã—" : mark.kind === "image" && mark.data ? <img src={mark.data} className="h-full w-full object-contain"/> : null}{selected === mark.id && Object.entries(resizeHandles).map(([edge, classes]) => <button key={edge} type="button" aria-label={`Resize ${edge}`} onPointerDown={event => beginResize(event, mark, edge)} className={`absolute z-10 h-2.5 w-2.5 rounded-full border border-white bg-blue-600 ${classes}`}/>)}</div>)}</div></div></div></div>
      </>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <input ref={imageInput} type="file" accept="image/png,image/jpeg" className="hidden" onChange={event => { const chosen = event.target.files?.[0]; if (!chosen) return; const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === "string") add("image", { x: .3, y: .3 }, { w: .25, h: .16, data: reader.result }); }; reader.readAsDataURL(chosen); event.currentTarget.value = ""; }}/>
    </div>
  </ToolLayout>;
}

function Thumbnail({ file, n, active, onClick }: { file: File; n: number; active: boolean; onClick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null); const [ready, setReady] = useState(false);
  useEffect(() => { let live = true; let task: { cancel: () => void; promise: Promise<unknown> } | undefined; pdfData(file).then(data => pdfjsLib.getDocument({ data }).promise).then(doc => doc.getPage(n)).then(pdfPage => { if (!live || !ref.current) return; const viewport = pdfPage.getViewport({ scale: .2 }), thumbCanvas = ref.current; thumbCanvas.width = viewport.width; thumbCanvas.height = viewport.height; task = pdfPage.render({ canvas: thumbCanvas, canvasContext: thumbCanvas.getContext("2d")!, viewport }); return task.promise.then(() => { if (live) setReady(true); }); }).catch(err => { if (live) console.error("PDF thumbnail render failed:", err); }); return () => { live = false; task?.cancel(); }; }, [file, n]);
  return <button type="button" onClick={onClick} className={`block w-full rounded border p-1 ${active ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}>{!ready && <span className="block h-20 animate-pulse bg-slate-100"/>}<canvas ref={ref} className={`mx-auto max-h-24 ${ready ? "" : "hidden"}`}/><span className="text-[10px]">{n}</span></button>;
}


