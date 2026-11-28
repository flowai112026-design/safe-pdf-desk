import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { FileDropzone } from "@/components/FileDropzone";
import { toolContent } from "@/config/site";
export default function ToolPage({path}:{path:string}){const data=toolContent[path];const [files,setFiles]=useState<File[]>([]);return <ToolLayout title={data.title} metaDescription={data.meta} h1={data.h1} subtitle={data.subtitle}><div className="max-w-2xl"><FileDropzone files={files} onFilesChange={setFiles} multiple={false}/><p className="mt-4 text-sm text-slate-500">Your file is selected locally. This tool is being prepared; processing will be added in a future update.</p></div></ToolLayout>}
