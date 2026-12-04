import { CanonicalTag } from "./components/CanonicalTag";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Index from "./pages/Index";
import ToolPage from "./pages/ToolPage";
import InfoPage from "./pages/InfoPage";
import Guides from "./pages/Guides";
import EditPdf from "./pages/EditPdf";
import BlogIndex from "./pages/BlogIndex";
import BlogPostPage from "./pages/BlogPost";
import NotFound from "./pages/NotFound";
import { tools } from "@/config/site";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
      <CanonicalTag />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/guides/:slug" element={<Guides />} />
          <Route path="/blog" element={<BlogIndex />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/free-pdf-editor" element={<EditPdf />} />
          {tools
            .filter((t) => t.path !== "/free-pdf-editor")
            .map((t) => (
              <Route
                key={t.path}
                path={t.path}
                element={<ToolPage path={t.path} />}
              />
            ))}
          <Route path="/privacy-policy" element={<InfoPage kind="privacy" />} />
          <Route path="/terms" element={<InfoPage kind="terms" />} />
          <Route path="/about" element={<InfoPage kind="about" />} />
          <Route path="/contact" element={<InfoPage kind="contact" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

