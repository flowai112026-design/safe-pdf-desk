import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Zap, Infinity, LockKeyhole, FileDown, Files, Scissors, Image, Images, GalleryHorizontal, RotateCw, ListOrdered, Stamp, FileSignature, FilePenLine } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ResponsiveLeaderboard, SidebarSkyscraper, MediumRectangleAd, CompactBanner468, NativeBannerAd, SmartlinkButton } from "@/components/AdsterraAds";
import { tools, site } from "@/config/site";

const iconByName:Record<string,typeof FilePenLine>={FilePenLine,FileDown,Files,Scissors,Image,Images,GalleryHorizontal,RotateCw,ListOrdered,Stamp,FileSignature};

export default function Index(){
  useEffect(()=>{
    document.title="SafePDFDesk — Free Private Online PDF Tools";
    const meta=document.querySelector('meta[name="description"]');
    meta?.setAttribute("content","Free private online PDF tools for editing, merging, splitting, compressing, signing, and more. Files are processed in your browser and never uploaded.");
  },[]);

  return <>
    <Header/>
    <div className="mx-auto flex max-w-[1640px] justify-center gap-4 px-2 lg:px-4">
      <SidebarSkyscraper className="pt-8"/>
      <main className="min-w-0 flex-1">
        <CompactBanner468 className="mt-4 mb-0"/>
        <section className="overflow-hidden border-b border-slate-100 bg-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:py-16 lg:grid-cols-[1.1fr_.9fr] lg:px-8 lg:py-20">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                <ShieldCheck size={15}/>{site.promise}
              </div>
              <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl">
                Free PDF tools that work <span className="text-blue-600">right here.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
                Free, private PDF tools with no upload limits and no waiting. Edit documents, add notes, or manage pages; files stay on your device from start to finish.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/free-pdf-editor" className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3.5 font-semibold text-white shadow-md shadow-blue-200 hover:bg-blue-700">
                  Try Edit PDF <ArrowRight size={18}/>
                </Link>
                <SmartlinkButton label="Featured Partner Tool"/>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5"><LockKeyhole size={14} className="text-emerald-600"/>Private by design</span>
                <span className="flex items-center gap-1.5"><Zap size={14} className="text-blue-600"/>Free browser tools</span>
                <span className="flex items-center gap-1.5"><Infinity size={14} className="text-blue-600"/>No daily limits</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[470px]">
              <div className="absolute -right-3 top-2 h-52 w-52 rounded-full bg-emerald-100/70 blur-3xl"/>
              <div className="relative rounded-[2rem] border border-slate-200 bg-slate-50 p-6 shadow-xl shadow-slate-200/60">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-300"/>
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300"/>
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400"/>
                  <span className="ml-auto text-xs font-medium text-slate-400">safepdfdesk.com</span>
                </div>
                <div className="grid min-h-64 place-items-center py-8">
                  <div className="relative">
                    <div className="flex h-40 w-32 flex-col items-center justify-center rounded-2xl border border-blue-100 bg-white shadow-lg">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <FilePenLine size={27}/>
                      </div>
                      <div className="h-2 w-16 rounded bg-slate-200"/>
                      <div className="mt-2 h-2 w-20 rounded bg-slate-100"/>
                      <div className="mt-2 h-2 w-14 rounded bg-slate-100"/>
                    </div>
                    <div className="absolute -bottom-4 -right-7 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-slate-50 bg-emerald-500 text-white shadow-lg">
                      <ShieldCheck size={28}/>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
                  <span className="text-sm font-semibold text-slate-700">Editing on this device</span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">LOCAL</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <ResponsiveLeaderboard/>

        <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-blue-700">Your everyday PDF toolkit</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">What would you like to do?</h2>
              <p className="mt-2 text-slate-600">Choose a tool. Add a file. Get it done.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">11 free tools</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {tools.map(tool=>{
              const Icon=iconByName[tool.icon]||FilePenLine;
              const cardClass="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/60";
              return (
                <Link key={tool.path} to={tool.path} className={cardClass}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon size={21}/>
                  </span>
                  <h3 className="mt-4 font-semibold text-slate-900">{tool.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-500">{tool.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                    Open tool <ArrowRight size={13}/>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <NativeBannerAd/>
        <MediumRectangleAd/>

        <section className="bg-slate-900 py-16 text-white lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                <ShieldCheck size={15}/> Privacy is the default
              </span>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Your documents are yours. We keep it that way.</h2>
              <p className="mt-4 max-w-lg leading-7 text-slate-300">
                SafePDFDesk processes files locally in your browser. The file you select is read by your device and never transferred to our servers.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {n:"01",t:"Choose a file",d:"Select documents directly from your device."},
                {n:"02",t:"Process locally",d:"Your browser does the work on your device."},
                {n:"03",t:"Save your result",d:"Download the finished file when ready."}
              ].map(x=>(
                <div key={x.n} className="rounded-2xl border border-slate-700 bg-slate-800/70 p-5">
                  <span className="text-sm font-bold text-emerald-300">{x.n}</span>
                  <h3 className="mt-5 font-semibold">{x.t}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{x.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <ResponsiveLeaderboard className="my-6"/>
      </main>
      <SidebarSkyscraper className="pt-8"/>
    </div>
    <Footer/>
  </>;
}
