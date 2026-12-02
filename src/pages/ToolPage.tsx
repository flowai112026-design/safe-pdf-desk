import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import JSZip from "jszip";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, LoaderCircle, Move, RotateCcw, Trash2, Undo2, X } from "lucide-react";
import { ToolLayout } from "@/components/ToolLayout";
import { FileDropzone } from "@/components/FileDropzone";
import { toolContent } from "@/config/site";
import { pdfjsLib } from "@/lib/pdfjs";

type PageProps={path:string};
type SigBox={x:number;y:number;w:number;h:number};
const size=(n:number)=>n<1048576?`${(n/1024).toFixed(0)} KB`:`${(n/1048576).toFixed(2)} MB`;
const saveBlob=(blob:Blob,name:string)=>{const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
const makeGuide=(name:string)=>[
{heading:`How to use ${name}`,body:`1. Choose a supported file using the picker or drag it into the workspace. 2. Review the available settings and arrange or select pages as needed. 3. Start processing and save the generated file to your device. Your source remains in your browser while the tool works; SafePDFDesk does not upload your document. For best results, use a modern browser and keep this tab open until the download begins.`},
{heading:`Private processing in your browser`,body:`This tool uses browser-side PDF libraries and your device's memory to read and transform the selected document. No PDF upload or remote processing request is part of the operation. When complete, the browser creates a downloadable file from the generated data. Large documents and high-resolution rendering can require extra memory and processing time, especially on mobile devices. Keep an original copy until you have checked the result in your preferred PDF reader.`},
{heading:`Tips for a reliable result`,body:`Check that the document opens normally before processing, and make sure page selection and output options match what you need. Password-protected, damaged, unusually complex, or unsupported PDFs may not be processable. Review output dimensions and quality after downloading. Compression, image conversion, and page rebuilding can affect selectable text, links, forms, color, or file size; retain the source if those details matter.`},
];
const commonFaq=(name:string)=>[
{question:`Are my files uploaded when I use ${name}?`,answer:"No. The selected documents are processed in your browser and are not sent to SafePDFDesk servers. The generated download is created on your device."},
{question:"Can I use this tool offline?",answer:"Once the page and required assets have loaded, the processing operation itself runs locally. The first visit requires an internet connection to load the website."},
{question:"Why did processing fail?",answer:"The PDF may be damaged, password protected, unusually complex, or too large for available browser memory. Try a valid unlocked file or a smaller batch."},
{question:"Will my original file be changed?",answer:"No. The tool reads your selected file and creates a separate output. Your original remains unchanged on your device."},
{question:"Is there a file size limit?",answer:"There is no fixed upload limit because files are not uploaded. Practical limits depend on your device memory, browser, and document complexity."},
];
export default function ToolPage({path}:PageProps){
 const data=toolContent[path];const imageTool=path==="/free-jpg-to-pdf";const [files,setFiles]=useState<File[]>([]);const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [done,setDone]=useState(false);const [range,setRange]=useState("");const [pages,setPages]=useState(0);const [compressed,setCompressed]=useState<number|null>(null);const [level,setLevel]=useState("recommended");const [pageSize,setPageSize]=useState("fit");const [orientation,setOrientation]=useState("portrait");const [position,setPosition]=useState("bottom-center");const [numberFormat,setNumberFormat]=useState("plain");const [watermark,setWatermark]=useState("CONFIDENTIAL");const [opacity,setOpacity]=useState(.25);const [fontSize,setFontSize]=useState(32);const [angle,setAngle]=useState(-45);const [rotateAll,setRotateAll]=useState(false);const [rotateBy,setRotateBy]=useState(90);const [signMode,setSignMode]=useState("draw");const [signature,setSignature]=useState("");const [signPage,setSignPage]=useState(1);const [signPosition,setSignPosition]=useState("bottom-right");const [color,setColor]=useState("#000000");const canvas=useRef<HTMLCanvasElement>(null);const drawing=useRef(false);const strokeHistory=useRef<ImageData[]>([]);const [strokeCount,setStrokeCount]=useState(0);const [rotations,setRotations]=useState<Record<number,number>>({});const [deleted,setDeleted]=useState<number[]>([]);const [order,setOrder]=useState<number[]>([]);
 const [signPreviewUrl,setSignPreviewUrl]=useState("");const [signPreviewSize,setSignPreviewSize]=useState({w:612,h:792});const [drawnSigUrl,setDrawnSigUrl]=useState("");const [sigBox,setSigBox]=useState<SigBox>({x:0.62,y:0.84,w:0.30,h:0.09});const [showSigOverlay,setShowSigOverlay]=useState(true);
 const previewWrapRef=useRef<HTMLDivElement>(null);
 const dragState=useRef<{mode:"move"|"resize";startX:number;startY:number;orig:SigBox}|null>(null);
 const pdfFile=files[0];const canProcess=files.length>0&&(!["/free-merge-pdf"].includes(path)||files.length>1);
 const content=useMemo(()=>makeGuide(data.title),[data.title]);
 const updateFiles=(next:File[])=>{setFiles(next);setError("");setDone(false);setCompressed(null);setPages(0);setDeleted([]);setRotations({});setOrder([]);setRange("");setSignPage(1);setSignPreviewUrl("");setShowSigOverlay(true);if(next[0]&&!imageTool){next[0].arrayBuffer().then(b=>pdfjsLib.getDocument({data:b}).promise.then(doc=>{setPages(doc.numPages);setRange(`1-${doc.numPages}`)}).catch(()=>{}))}};
 const move=(i:number,dir:number)=>{const next=[...files];const j=i+dir;if(j<0||j>=next.length)return;[next[i],next[j]]=[next[j],next[i]];setFiles(next)};
 const renderPage=async(file:File,n:number,scale=1.5)=>{const doc=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;const page=await doc.getPage(n);const vp=page.getViewport({scale});const c=document.createElement("canvas");c.width=vp.width;c.height=vp.height;await page.render({canvas:c,canvasContext:c.getContext("2d")!,viewport:vp}).promise;return c};

 useEffect(()=>{
  if(path!=="/free-sign-pdf"||!pdfFile||pages<1){setSignPreviewUrl("");return}
  let cancelled=false;
  const clampedPage=Math.min(Math.max(signPage,1),pages);
  renderPage(pdfFile,clampedPage,1.4).then(c=>{
   if(cancelled)return;
   setSignPreviewSize({w:c.width,h:c.height});
   setSignPreviewUrl(c.toDataURL("image/png"));
  }).catch(()=>{if(!cancelled)setSignPreviewUrl("")});
  return()=>{cancelled=true};
 },[path,pdfFile,signPage,pages]);

 const applyPresetPosition=(pos:string)=>{
  setSignPosition(pos);
  setShowSigOverlay(true);
  setSigBox(prev=>{
   const w=prev.w,h=prev.h;
   if(pos==="bottom-left")return{x:0.06,y:Math.max(0.04,0.94-h),w,h};
   if(pos==="bottom-right")return{x:Math.max(0.04,0.94-w),y:Math.max(0.04,0.94-h),w,h};
   if(pos==="top-left")return{x:0.06,y:0.06,w,h};
   if(pos==="top-right")return{x:Math.max(0.04,0.94-w),y:0.06,w,h};
   if(pos==="center")return{x:(1-w)/2,y:(1-h)/2,w,h};
   return prev;
  });
 };

 const startBoxDrag=(e:React.PointerEvent,mode:"move"|"resize")=>{
  e.stopPropagation();
  e.preventDefault();
  dragState.current={mode,startX:e.clientX,startY:e.clientY,orig:{...sigBox}};
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
 };

 const moveBoxDrag=(e:React.PointerEvent)=>{
  if(!dragState.current||!previewWrapRef.current)return;
  const rect=previewWrapRef.current.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const dx=(e.clientX-dragState.current.startX)/rect.width;
  const dy=(e.clientY-dragState.current.startY)/rect.height;
  const {mode,orig}=dragState.current;
  setSignPosition("custom");
  if(mode==="move"){
   const nx=Math.min(Math.max(0,orig.x+dx),1-orig.w);
   const ny=Math.min(Math.max(0,orig.y+dy),1-orig.h);
   setSigBox({x:nx,y:ny,w:orig.w,h:orig.h});
  }else{
   const nw=Math.min(Math.max(0.10,orig.w+dx),1-orig.x);
   const nh=Math.min(Math.max(0.04,orig.h+dy),1-orig.y);
   setSigBox({x:orig.x,y:orig.y,w:nw,h:nh});
  }
 };

 const endBoxDrag=()=>{dragState.current=null};

 const renderTypedSignaturePng=(text:string,hexColor:string)=>{
  const c=document.createElement("canvas");
  c.width=600;c.height=180;
  const ctx=c.getContext("2d")!;
  ctx.clearRect(0,0,c.width,c.height);
  ctx.fillStyle=hexColor;
  ctx.font="italic 64px Georgia, 'Times New Roman', serif";
  ctx.textBaseline="middle";
  ctx.textAlign="center";
  ctx.fillText(text||"Signature",c.width/2,c.height/2,c.width-40);
  return c.toDataURL("image/png");
 };

 const clearDrawnSignature=()=>{
  const c=canvas.current;
  if(c)c.getContext("2d")?.clearRect(0,0,600,180);
  strokeHistory.current=[];
  setStrokeCount(0);
  setDrawnSigUrl("");
 };

 const undoDrawnStroke=()=>{
  const c=canvas.current;
  if(!c)return;
  const ctx=c.getContext("2d")!;
  const prev=strokeHistory.current.pop();
  if(prev){
   ctx.putImageData(prev,0,0);
   setStrokeCount(strokeHistory.current.length);
   setDrawnSigUrl(strokeHistory.current.length>0?c.toDataURL("image/png"):"");
  }else{
   clearDrawnSignature();
  }
 };

 const clearAllSignature=()=>{
  clearDrawnSignature();
  setSignature("");
  setShowSigOverlay(false);
 };

 const download=async()=>{setError("");setBusy(true);setDone(false);try{
 if(path==="/free-merge-pdf"){const out=await PDFDocument.create();for(const f of files){const doc=await PDFDocument.load(await f.arrayBuffer());for(const p of await out.copyPages(doc,doc.getPageIndices()))out.addPage(p)}saveBlob(new Blob([await out.save()],{type:"application/pdf"}),"merged.pdf")}
 else if(path==="/free-split-pdf"){const doc=await PDFDocument.load(await pdfFile.arrayBuffer());const indices=range.split(",").flatMap(part=>{const [a,b]=part.trim().split("-").map(Number);return Array.from({length:Math.max(0,(b||a)-a+1)},(_,i)=>a+i-1)});if(indices.some(i=>i<0||i>=doc.getPageCount())||!indices.length)throw new Error("Enter a valid page range within the document.");const out=await PDFDocument.create();for(const p of await out.copyPages(doc,indices))out.addPage(p);saveBlob(new Blob([await out.save()],{type:"application/pdf"}),"split-pages.pdf")}
 else if(path==="/free-compress-pdf"){const src=await pdfjsLib.getDocument({data:await pdfFile.arrayBuffer()}).promise;const out=await PDFDocument.create();const opts=level==="light"?{scale:1.5,quality:.84}:level==="strong"?{scale:.85,quality:.48}:{scale:1.15,quality:.65};for(let i=1;i<=src.numPages;i++){const c=await renderPage(pdfFile,i,opts.scale);const jpg=await new Promise<Blob>(r=>c.toBlob(b=>r(b!),"image/jpeg",opts.quality));const bytes=await jpg.arrayBuffer();const image=await out.embedJpg(bytes);const pg=out.addPage([image.width,image.height]);pg.drawImage(image,{x:0,y:0,width:image.width,height:image.height})}const bytes=await out.save();setCompressed(bytes.length);saveBlob(new Blob([bytes],{type:"application/pdf"}),"compressed.pdf")}
 else if(path==="/free-jpg-to-pdf"){const out=await PDFDocument.create();for(const f of files){const bytes=await f.arrayBuffer();const image=f.type==="image/png"?await out.embedPng(bytes):await out.embedJpg(bytes);let w=image.width,h=image.height;if(pageSize==="a4"){const a4=orientation==="portrait"?[595.28,841.89]:[841.89,595.28];const scale=Math.min(a4[0]/w,a4[1]/h);const pg=out.addPage(a4 as [number,number]);w*=scale;h*=scale;pg.drawImage(image,{x:(a4[0]-w)/2,y:(a4[1]-h)/2,width:w,height:h});}else{const pg=out.addPage([w,h]);pg.drawImage(image,{x:0,y:0,width:w,height:h})}}saveBlob(new Blob([await out.save()],{type:"application/pdf"}),"images.pdf")}
 else if(path==="/free-pdf-to-jpg"){const zip=new JSZip();for(let i=1;i<=pages;i++){const c=await renderPage(pdfFile,i,2);const blob=await new Promise<Blob>(r=>c.toBlob(b=>r(b!),"image/jpeg",.92));zip.file(`page-${i}.jpg`,blob)}saveBlob(await zip.generateAsync({type:"blob"}),"pdf-pages.zip")}
 else if(path==="/free-organize-pdf"){const src=await PDFDocument.load(await pdfFile.arrayBuffer());const out=await PDFDocument.create();const ids=order.length?order:Array.from({length:src.getPageCount()},(_,i)=>i);for(const i of ids.filter(i=>!deleted.includes(i)))for(const p of await out.copyPages(src,[i]))out.addPage(p);saveBlob(new Blob([await out.save()],{type:"application/pdf"}),"organized.pdf")}
 else if(path==="/free-rotate-pdf"){const src=await PDFDocument.load(await pdfFile.arrayBuffer());src.getPages().forEach((p,i)=>p.setRotation(degrees(((p.getRotation().angle+(rotations[i]??(rotateAll?rotateBy:0)))%360+360)%360)));saveBlob(new Blob([await src.save()],{type:"application/pdf"}),"rotated.pdf")}
 else if(path==="/free-add-page-numbers"){const doc=await PDFDocument.load(await pdfFile.arrayBuffer());const font=await doc.embedFont(StandardFonts.Helvetica);doc.getPages().forEach((p,i)=>{const {width,height}=p.getSize();const text=numberFormat==="count"?`Page ${i+1} of ${doc.getPageCount()}`:`${i+1}`;const x=position==="bottom-center"?(width-font.widthOfTextAtSize(text,10))/2:width-font.widthOfTextAtSize(text,10)-28;const y=position==="top-right"?height-28:24;p.drawText(text,{x,y,size:10,font,color:rgb(.16,.2,.27)})});saveBlob(new Blob([await doc.save()],{type:"application/pdf"}),"numbered.pdf")}
 else if(path==="/free-watermark-pdf"){const doc=await PDFDocument.load(await pdfFile.arrayBuffer());const font=await doc.embedFont(StandardFonts.HelveticaBold);doc.getPages().forEach(p=>{const {width,height}=p.getSize();const tw=font.widthOfTextAtSize(watermark,fontSize);p.drawText(watermark,{x:(width-tw)/2,y:height/2,size:fontSize,font,color:rgb(.25,.32,.42),opacity,rotate:degrees(angle)})});saveBlob(new Blob([await doc.save()],{type:"application/pdf"}),"watermarked.pdf")}
 else if(path==="/free-sign-pdf"){
  const doc=await PDFDocument.load(await pdfFile.arrayBuffer());
  const sigDataUrl=signMode==="draw"?canvas.current!.toDataURL("image/png"):renderTypedSignaturePng(signature,color);
  const png=await doc.embedPng(sigDataUrl);
  const p=doc.getPage(Math.min(Math.max(signPage,1),doc.getPageCount())-1);
  const {width,height}=p.getSize();
  const markWidth=sigBox.w*width;
  const markHeight=sigBox.h*height;
  const x=sigBox.x*width;
  const y=height-(sigBox.y*height)-markHeight;
  p.drawImage(png,{x,y,width:markWidth,height:markHeight});
  saveBlob(new Blob([await doc.save()],{type:"application/pdf"}),"signed.pdf");
 }
 setDone(true);
 }catch(e){setError(e instanceof Error?e.message:"Processing failed. Check the selected file and settings, then try again.")}finally{setBusy(false)}};
 const reset=()=>{updateFiles([]);setDone(false);setError("");setSignature("");clearDrawnSignature();setCompressed(null)};
 const movePage=(i:number,delta:number)=>{const current=order.length?order:Array.from({length:pages},(_,k)=>k);const j=i+delta;if(j<0||j>=current.length)return;[current[i],current[j]]=[current[j],current[i]];setOrder([...current])};
 const drawStart=(e:React.PointerEvent<HTMLCanvasElement>)=>{
  drawing.current=true;
  setShowSigOverlay(true);
  const c=canvas.current!;
  const r=c.getBoundingClientRect();
  const ctx=c.getContext("2d")!;
  strokeHistory.current.push(ctx.getImageData(0,0,c.width,c.height));
  setStrokeCount(strokeHistory.current.length);
  ctx.strokeStyle=color;ctx.lineWidth=3;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo((e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height);
  c.setPointerCapture(e.pointerId);
 };
 const drawMove=(e:React.PointerEvent<HTMLCanvasElement>)=>{if(!drawing.current)return;const c=canvas.current!;const r=c.getBoundingClientRect();const ctx=c.getContext("2d")!;ctx.lineTo((e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height);ctx.stroke()};
 const drawEnd=()=>{if(!drawing.current)return;drawing.current=false;if(canvas.current)setDrawnSigUrl(canvas.current.toDataURL("image/png"))};
 const activeSigPreview=signMode==="draw"?drawnSigUrl:(signature?renderTypedSignaturePng(signature,color):"");
 const hasSignature=signMode==="draw"?Boolean(drawnSigUrl):Boolean(signature.trim());
 const workspace=<>
 {imageTool?<ImageUpload files={files} setFiles={updateFiles}/>:<FileDropzone files={files} onFilesChange={updateFiles} multiple={path==="/free-merge-pdf"} />}
 {files.length>0&&!imageTool&&<div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"><span>{pages?`${pages} pages · `:""}{files.map(f=>size(f.size)).join(" + ")}</span><span className="font-semibold text-emerald-700">Processed on this device</span></div>}
 {files.length>1&&(path==="/free-merge-pdf"||imageTool)&&<div className="mt-3 space-y-2">{files.map((f,i)=><div key={`${f.name}-${i}`} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2"><span className="truncate text-sm">{i+1}. {f.name}</span><span className="flex gap-1"><button type="button" onClick={()=>move(i,-1)} disabled={!i} className="rounded-lg border p-2 disabled:opacity-30"><ArrowUp size={14}/></button><button type="button" onClick={()=>move(i,1)} disabled={i===files.length-1} className="rounded-lg border p-2 disabled:opacity-30"><ArrowDown size={14}/></button><button type="button" onClick={()=>updateFiles(files.filter((_,j)=>j!==i))} className="rounded-lg p-2 text-red-600"><X size={14}/></button></span></div>)}</div>}
 {files.length>0&&<div className="mt-5 space-y-4">{path==="/free-split-pdf"&&<label className="block text-sm font-medium">Pages to extract (for example, 1-3, 5)<input value={range} onChange={e=>setRange(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5" placeholder="1-3, 5"/></label>}
 {path==="/free-compress-pdf"&&<div><label className="block text-sm font-medium">Compression level</label><select value={level} onChange={e=>setLevel(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5"><option value="light">Light — higher quality</option><option value="recommended">Recommended — balanced</option><option value="strong">Strong — smaller output</option></select>{compressed!==null&&<p className="mt-2 text-sm text-slate-600">Original: {size(pdfFile.size)} · Compressed: {size(compressed)} · {Math.max(0,Math.round((1-compressed/pdfFile.size)*100))}% saved</p>}</div>}
 {imageTool&&<div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium">Page size<select value={pageSize} onChange={e=>setPageSize(e.target.value)} className="mt-2 block w-full rounded-xl border px-3 py-2.5"><option value="fit">Fit to Image</option><option value="a4">A4</option></select></label><label className="text-sm font-medium">Orientation<select value={orientation} onChange={e=>setOrientation(e.target.value)} className="mt-2 block w-full rounded-xl border px-3 py-2.5"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label></div>}
 {path==="/free-add-page-numbers"&&<div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Position<select value={position} onChange={e=>setPosition(e.target.value)} className="mt-2 block w-full rounded-xl border px-3 py-2.5"><option value="bottom-center">Bottom center</option><option value="bottom-right">Bottom right</option><option value="top-right">Top right</option></select></label><label className="text-sm">Format<select value={numberFormat} onChange={e=>setNumberFormat(e.target.value)} className="mt-2 block w-full rounded-xl border px-3 py-2.5"><option value="plain">1</option><option value="count">Page 1 of N</option></select></label></div>}
 {path==="/free-watermark-pdf"&&<div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Watermark text<input value={watermark} onChange={e=>setWatermark(e.target.value)} className="mt-2 block w-full rounded-xl border px-3 py-2.5"/></label><label className="text-sm">Opacity: {opacity.toFixed(2)}<input type="range" min="0.05" max="0.8" step="0.05" value={opacity} onChange={e=>setOpacity(+e.target.value)} className="mt-2 block w-full"/></label><label className="text-sm">Font size<input type="number" min="8" max="96" value={fontSize} onChange={e=>setFontSize(+e.target.value)} className="mt-2 block w-full rounded-xl border px-3 py-2.5"/></label><label className="text-sm">Rotation: {angle}°<input type="range" min="-90" max="90" value={angle} onChange={e=>setAngle(+e.target.value)} className="mt-2 block w-full"/></label></div>}
 {path==="/free-rotate-pdf"&&<div className="flex flex-wrap items-end gap-3"><label className="text-sm">Rotate by<select value={rotateBy} onChange={e=>setRotateBy(+e.target.value)} className="mt-2 block rounded-xl border px-3 py-2.5"><option value={90}>90°</option><option value={180}>180°</option><option value={270}>270°</option></select></label><label className="flex items-center gap-2 pb-3 text-sm"><input type="checkbox" checked={rotateAll} onChange={e=>setRotateAll(e.target.checked)}/> Apply to all pages</label></div>}
 {path==="/free-organize-pdf"&&pages>0&&<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{Array.from({length:pages},(_,i)=><div key={i} className={`rounded-xl border p-2 ${deleted.includes(i)?"opacity-40":""}`}><PageThumbnail file={pdfFile} page={i+1}/><div className="mt-2 flex items-center justify-between text-xs"><span>Page {i+1}</span><span className="flex gap-1"><button type="button" onClick={()=>movePage(i,-1)} className="rounded border p-1"><ArrowUp size={12}/></button><button type="button" onClick={()=>movePage(i,1)} className="rounded border p-1"><ArrowDown size={12}/></button><button type="button" onClick={()=>setDeleted(d=>d.includes(i)?d.filter(x=>x!==i):[...d,i])} className="rounded border p-1 text-red-600">{deleted.includes(i)?"Restore":"Delete"}</button></span></div></div>)}</div>}
 {path==="/free-rotate-pdf"&&pages>0&&<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{Array.from({length:pages},(_,i)=><div key={i} className="rounded-xl border p-2"><PageThumbnail file={pdfFile} page={i+1}/><div className="mt-2 flex items-center justify-between text-xs"><span>Page {i+1} · {rotations[i]??0}°</span><button type="button" onClick={()=>setRotations(r=>({...r,[i]:((r[i]??0)+rotateBy)%360}))} className="rounded-lg border px-2 py-1">Rotate</button></div></div>)}</div>}
 {path==="/free-sign-pdf"&&<div className="space-y-4">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <div className="flex gap-4 text-sm">
    <label className="inline-flex items-center gap-1.5"><input type="radio" checked={signMode==="draw"} onChange={()=>setSignMode("draw")}/> Draw</label>
    <label className="inline-flex items-center gap-1.5"><input type="radio" checked={signMode==="type"} onChange={()=>setSignMode("type")}/> Type</label>
   </div>
   <label className="text-sm">Signature color <input type="color" value={color} onChange={e=>setColor(e.target.value)} className="ml-2 h-8 w-11 align-middle"/></label>
  </div>

  {signMode==="draw"?<div>
   <canvas ref={canvas} width={600} height={180} onPointerDown={drawStart} onPointerMove={drawMove} onPointerUp={drawEnd} onPointerLeave={drawEnd} className="h-32 w-full touch-none rounded-xl border border-slate-300 bg-white"/>
   <div className="mt-2 flex flex-wrap items-center gap-3">
    <button type="button" disabled={strokeCount===0} onClick={undoDrawnStroke} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"><Undo2 size={13}/> Undo</button>
    <button type="button" disabled={strokeCount===0&&!drawnSigUrl} onClick={clearDrawnSignature} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-40"><Trash2 size={13}/> Clear signature</button>
   </div>
  </div>:<div>
   <input value={signature} onChange={e=>{setSignature(e.target.value);setShowSigOverlay(true)}} className="w-full rounded-xl border border-slate-300 px-3 py-2.5" placeholder="Type your signature"/>
   <div className="mt-2 flex items-center gap-3">
    <button type="button" disabled={!signature} onClick={()=>setSignature("")} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-40"><Trash2 size={13}/> Clear signature</button>
   </div>
  </div>}

  <div className="grid gap-3 sm:grid-cols-2">
   <label className="text-sm">Page
    <input type="number" min="1" max={Math.max(1,pages)} value={signPage} onChange={e=>setSignPage(Math.min(Math.max(1,+e.target.value||1),Math.max(1,pages)))} className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3 py-2"/>
   </label>
   <label className="text-sm">Quick position
    <select value={signPosition} onChange={e=>applyPresetPosition(e.target.value)} className="mt-1.5 block w-full rounded-xl border border-slate-300 px-3 py-2">
     <option value="bottom-right">Bottom right</option>
     <option value="bottom-left">Bottom left</option>
     <option value="center">Center</option>
     <option value="top-right">Top right</option>
     <option value="top-left">Top left</option>
     <option value="custom">Custom (dragged on preview)</option>
    </select>
   </label>
  </div>

  {pages>0&&<div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
   <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700"><Move size={14} className="text-blue-600"/> Drag or resize your signature anywhere on the page</span>
    <div className="flex items-center gap-1.5">
     {!showSigOverlay&&<button type="button" onClick={()=>setShowSigOverlay(true)} className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100">+ Show signature box</button>}
     <button type="button" disabled={signPage<=1} onClick={()=>setSignPage(p=>Math.max(1,p-1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"><ChevronLeft size={14}/> Prev</button>
     <span className="px-2 text-xs font-semibold text-slate-700">Page {signPage} of {pages}</span>
     <button type="button" disabled={signPage>=pages} onClick={()=>setSignPage(p=>Math.min(pages,p+1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40">Next <ChevronRight size={14}/></button>
    </div>
   </div>

   <div className="flex justify-center overflow-hidden rounded-xl border border-slate-300 bg-slate-200/70 p-2 sm:p-4">
    <div ref={previewWrapRef} className="relative select-none shadow-md bg-white" style={{aspectRatio:`${signPreviewSize.w} / ${signPreviewSize.h}`,width:"100%",maxWidth:"540px"}}>
     {signPreviewUrl?<img src={signPreviewUrl} alt={`PDF page ${signPage} preview`} draggable={false} className="block h-full w-full pointer-events-none"/>:<div className="flex h-96 items-center justify-center text-xs text-slate-400">Rendering page preview…</div>}
     {showSigOverlay&&<div
      onPointerDown={e=>startBoxDrag(e,"move")}
      onPointerMove={moveBoxDrag}
      onPointerUp={endBoxDrag}
      onPointerCancel={endBoxDrag}
      style={{left:`${sigBox.x*100}%`,top:`${sigBox.y*100}%`,width:`${sigBox.w*100}%`,height:`${sigBox.h*100}%`}}
      className="group absolute cursor-move touch-none rounded border-2 border-dashed border-blue-600 bg-blue-500/10 hover:bg-blue-500/15"
     >
      <button
       type="button"
       onPointerDown={e=>e.stopPropagation()}
       onClick={clearAllSignature}
       title="Delete signature"
       className="absolute -top-2.5 -right-2.5 flex h-5 w-5 items-center justify-center rounded-full border border-white bg-red-600 text-white shadow hover:bg-red-700"
      ><X size={11}/></button>
      {activeSigPreview?<img src={activeSigPreview} alt="Signature placement preview" draggable={false} className="h-full w-full object-contain pointer-events-none"/>:<span className="flex h-full w-full items-center justify-center text-[11px] font-semibold text-blue-700">Signature here</span>}
      <div
       onPointerDown={e=>startBoxDrag(e,"resize")}
       onPointerMove={moveBoxDrag}
       onPointerUp={endBoxDrag}
       onPointerCancel={endBoxDrag}
       title="Drag to resize"
       className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-white bg-blue-600 shadow"
      />
     </div>}
    </div>
   </div>
  </div>}
 </div>}
 {path==="/free-split-pdf"&&<button type="button" onClick={async()=>{setBusy(true);try{const src=await PDFDocument.load(await pdfFile.arrayBuffer());const zip=new JSZip();for(let i=0;i<src.getPageCount();i++){const out=await PDFDocument.create();for(const p of await out.copyPages(src,[i]))out.addPage(p);zip.file(`page-${i+1}.pdf`,await out.save())}saveBlob(await zip.generateAsync({type:"blob"}),"split-pages.zip");setDone(true)}catch{setError("Unable to split this PDF.")}finally{setBusy(false)}}} className="rounded-xl border border-blue-200 px-4 py-2.5 font-semibold text-blue-700">Split all pages into ZIP</button>}
 {path==="/free-pdf-to-jpg"&&<button type="button" onClick={async()=>{setBusy(true);try{for(let i=1;i<=pages;i++){const c=await renderPage(pdfFile,i,2);const b=await new Promise<Blob>(r=>c.toBlob(x=>r(x!),"image/jpeg",.92));saveBlob(b,`page-${i}.jpg`)}setDone(true)}catch{setError("Unable to render this PDF.")}finally{setBusy(false)}}} className="rounded-xl border border-blue-200 px-4 py-2.5 font-semibold text-blue-700">Download pages individually</button>}
 </div>}
 {error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
 {files.length>0&&!done&&<button type="button" disabled={!canProcess||busy||(path==="/free-sign-pdf"&&!hasSignature)||(path==="/free-watermark-pdf"&&!watermark)} onClick={download} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300">{busy?<><LoaderCircle size={18} className="animate-spin"/> Processing locally…</>:<><Download size={18}/> {path==="/free-merge-pdf"?"Merge PDFs":`Process ${data.title}`}</>}</button>}
 {done&&<div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><span className="text-sm font-semibold text-emerald-800">Your file was created and downloaded.</span><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-700"><RotateCcw size={15}/> Process another file</button></div>}
 {compressed!==null&&!done&&<p className="mt-3 text-sm text-slate-600">Original: {size(pdfFile.size)} · Compressed: {size(compressed)} ({Math.round((1-compressed/pdfFile.size)*100)}% saved)</p>}
 </>;
 return <ToolLayout title={data.title} seoTitle={data.seoTitle} metaDescription={data.meta} h1={data.h1} subtitle={data.subtitle} guideSections={content} faqs={commonFaq(data.title)}>{workspace}{["/free-merge-pdf","/free-sign-pdf","/free-compress-pdf"].includes(path)&&<section className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-5"><h2 className="font-semibold text-slate-900">Related tool</h2><p className="mt-1 text-sm text-slate-600">Need to make additional edits to your document? Try our free online PDF editor.</p><Link className="mt-3 inline-flex font-semibold text-blue-700 hover:underline" to="/free-pdf-editor">Free PDF Editor →</Link></section>}</ToolLayout>
}
function PageThumbnail({file,page}:{file:File;page:number}){const [src,setSrc]=useState("");useState(()=>{let alive=true;file.arrayBuffer().then(data=>pdfjsLib.getDocument({data}).promise).then(doc=>doc.getPage(page)).then(p=>{const vp=p.getViewport({scale:.26});const c=document.createElement("canvas");c.width=vp.width;c.height=vp.height;return p.render({canvas:c,canvasContext:c.getContext("2d")!,viewport:vp}).promise.then(()=>{if(alive)setSrc(c.toDataURL())})}).catch(()=>{});return()=>{alive=false}});return src?<img src={src} alt={`PDF page ${page}`} className="mx-auto h-36 w-full object-contain"/>:<div className="h-36 animate-pulse rounded bg-slate-100"/>}
function ImageUpload({files,setFiles}:{files:File[];setFiles:(f:File[])=>void}){const [error,setError]=useState("");return <div><label className="block cursor-pointer rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-5 py-10 text-center"><input type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple className="hidden" onChange={e=>{const chosen=Array.from(e.target.files||[]);const valid=chosen.filter(f=>["image/jpeg","image/png"].includes(f.type));setError(valid.length===chosen.length?"":"Choose JPG or PNG images only.");setFiles([...files,...valid]);e.target.value=""}}/><span className="font-semibold text-slate-900">Drop or browse JPG and PNG images</span><span className="mt-1 block text-sm text-slate-500">Images are loaded locally in your browser.</span></label>{error&&<p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}</div>}
export { PageThumbnail };
import React from "react";
export function SignatureDraw(){return null}
