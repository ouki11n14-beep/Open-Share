import { useState, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { FileWarning, Loader2 } from "lucide-react";

interface FilePreviewProps {
  url: string;
  type: string;
  name: string;
  category: string;
}

export function FilePreview({ url, type, name, category }: FilePreviewProps) {
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (category === "code" || type.startsWith("text/")) {
      setLoading(true);
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error("Failed to fetch file");
          return res.text();
        })
        .then((text) => {
          setContent(text);
          setLoading(false);
        })
        .catch(() => {
          setError(true);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [url, category, type]);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
          <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
          <p>Loading preview...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-destructive">
          <FileWarning className="w-12 h-12 mb-4 opacity-50" />
          <p className="font-medium">Preview unavailable</p>
          <p className="text-sm text-muted-foreground mt-1 text-center max-w-sm">
            This file type cannot be previewed or the file was not found. Please download it to view.
          </p>
        </div>
      );
    }

    if (category === "image" || type.startsWith("image/")) {
      return (
        <div className="relative w-full flex justify-center bg-black/40 rounded-xl overflow-hidden">
          <img 
            src={url} 
            alt={name} 
            className="max-h-[600px] object-contain w-auto h-auto transition-transform hover:scale-105 duration-700" 
            onError={() => setError(true)}
          />
        </div>
      );
    }

    if (category === "video" || type.startsWith("video/")) {
      return (
        <div className="w-full bg-black/60 rounded-xl overflow-hidden shadow-2xl border border-white/5">
          <video 
            src={url} 
            controls 
            className="w-full max-h-[600px]"
            onError={() => setError(true)}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    if (category === "audio" || type.startsWith("audio/")) {
      return (
        <div className="w-full p-8 bg-gradient-to-br from-white/5 to-white/10 rounded-xl border border-white/10 flex flex-col items-center justify-center">
          <div className="w-24 h-24 mb-8 rounded-full bg-primary/20 flex items-center justify-center shadow-[0_0_30px_rgba(0,240,255,0.2)] animate-pulse">
            <div className="w-16 h-16 rounded-full bg-primary/40 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-primary" />
            </div>
          </div>
          <audio 
            src={url} 
            controls 
            className="w-full max-w-md"
            onError={() => setError(true)}
          >
            Your browser does not support the audio element.
          </audio>
        </div>
      );
    }

    if (category === "code" || type.startsWith("text/")) {
      // Extract language from extension
      const ext = name.split('.').pop() || "javascript";
      const languageMap: Record<string, string> = {
        js: "javascript", ts: "typescript", py: "python", 
        html: "html", css: "css", json: "json", md: "markdown",
        rs: "rust", go: "rust", cpp: "cpp", c: "cpp"
      };
      
      return (
        <div className="rounded-xl overflow-hidden border border-white/10 shadow-2xl">
          <div className="bg-white/5 px-4 py-2 border-b border-white/5 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <span className="ml-2 text-xs font-mono text-muted-foreground">{name}</span>
          </div>
          <SyntaxHighlighter
            language={languageMap[ext] || "javascript"}
            style={vscDarkPlus}
            customStyle={{ margin: 0, padding: '1.5rem', background: '#0a0a0f', fontSize: '0.875rem' }}
            showLineNumbers
          >
            {content}
          </SyntaxHighlighter>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground bg-white/5 rounded-xl border border-white/5">
        <FileWarning className="w-12 h-12 mb-4 opacity-50" />
        <p className="font-medium">No Preview Available</p>
        <p className="text-sm text-center max-w-sm mt-2">
          This file type cannot be previewed directly in the browser. You can download it using the button below.
        </p>
      </div>
    );
  };

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  );
}
