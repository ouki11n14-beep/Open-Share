import { useState, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vs } from "react-syntax-highlighter/dist/esm/styles/prism";
import { FileWarning, Loader2, Music, Play } from "lucide-react";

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
  const [isPlaying, setIsPlaying] = useState(false);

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
          <p className="text-sm">読み込み中...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-destructive">
          <FileWarning className="w-10 h-10 mb-3 opacity-50" />
          <p className="font-semibold text-sm">プレビューできません</p>
          <p className="text-xs text-muted-foreground mt-1">ダウンロードしてご確認ください</p>
        </div>
      );
    }

    if (category === "image" || type.startsWith("image/")) {
      return (
        <div className="w-full flex justify-center bg-transparent overflow-hidden">
          <img 
            src={url} 
            alt={name} 
            className="max-h-[600px] object-contain rounded-xl shadow-sm" 
            onError={() => setError(true)}
          />
        </div>
      );
    }

    if (category === "video" || type.startsWith("video/")) {
      return (
        <div className="w-full bg-black rounded-2xl overflow-hidden shadow-sm">
          <video 
            src={url} 
            controls 
            className="w-full max-h-[600px] outline-none"
            onError={() => setError(true)}
          >
            お使いのブラウザは動画タグに対応していません。
          </video>
        </div>
      );
    }

    if (category === "audio" || type.startsWith("audio/")) {
      return (
        <div className="w-full py-12 px-4 bg-gradient-to-b from-muted/50 to-muted/20 rounded-2xl flex flex-col items-center justify-center">
          <div className="w-48 h-48 mb-8 rounded-2xl bg-white shadow-md border border-border flex items-center justify-center overflow-hidden">
            <Music className="w-16 h-16 text-muted-foreground/30" />
          </div>
          <p className="text-sm font-medium text-foreground mb-4">{name}</p>
          <div className="w-full max-w-md">
            <audio 
              src={url} 
              controls 
              className="w-full"
              onError={() => setError(true)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            >
              お使いのブラウザは音声タグに対応していません。
            </audio>
          </div>
        </div>
      );
    }

    if (category === "code" || type.startsWith("text/")) {
      const ext = name.split('.').pop() || "javascript";
      const languageMap: Record<string, string> = {
        js: "javascript", ts: "typescript", py: "python", 
        html: "html", css: "css", json: "json", md: "markdown",
        rs: "rust", go: "go", cpp: "cpp", c: "c", rb: "ruby",
        java: "java", swift: "swift", kt: "kotlin", sh: "bash"
      };
      
      return (
        <div className="rounded-xl overflow-hidden border border-border shadow-sm bg-white">
          <div className="bg-muted/50 px-4 py-2.5 border-b border-border flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
            </div>
            <span className="ml-2 text-[13px] font-mono text-muted-foreground font-medium">{name}</span>
          </div>
          <SyntaxHighlighter
            language={languageMap[ext] || "javascript"}
            style={vs}
            customStyle={{ margin: 0, padding: '1.5rem', background: '#ffffff', fontSize: '0.875rem' }}
            showLineNumbers
          >
            {content}
          </SyntaxHighlighter>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
        <FileWarning className="w-10 h-10 mb-3 opacity-50" />
        <p className="font-medium text-sm">ファイルをプレビューできません</p>
        <p className="text-xs mt-1">ダウンロードしてご確認ください</p>
      </div>
    );
  };

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  );
}
