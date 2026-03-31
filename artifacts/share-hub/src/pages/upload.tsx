import { useState, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { useDropzone } from "react-dropzone";
import { Layout } from "@/components/layout";
import { ArrowUpFromLine, File, X, Loader2, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/context/UserContext";
import { useQueryClient } from "@tanstack/react-query";
import { getListPostsQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const CATEGORIES = [
  { value: "code", label: "コード" },
  { value: "image", label: "画像" },
  { value: "video", label: "動画" },
  { value: "audio", label: "音楽・オーディオ" },
] as const;

function extractVideoThumbnail(file: File): Promise<Blob | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    video.src = url;
    video.muted = true;
    video.currentTime = 1;
    video.onloadeddata = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext("2d");
      if (!ctx) { URL.revokeObjectURL(url); resolve(null); return; }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(b => resolve(b), "image/jpeg", 0.75);
    };
    video.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    video.load();
  });
}

export default function Upload() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useUser();
  const queryClient = useQueryClient();

  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<Blob | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "code",
  });

  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const xhrRef = useRef<XMLHttpRequest | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selected = acceptedFiles[0];
      setFile(selected);
      setThumbnail(null);

      const type = selected.type;
      if (type.startsWith("image/")) setFormData(f => ({ ...f, category: "image" }));
      else if (type.startsWith("video/")) {
        setFormData(f => ({ ...f, category: "video" }));
        const thumb = await extractVideoThumbnail(selected);
        setThumbnail(thumb);
      }
      else if (type.startsWith("audio/")) setFormData(f => ({ ...f, category: "audio" }));
      else setFormData(f => ({ ...f, category: "code" }));

      if (!formData.title) {
        setFormData(f => ({ ...f, title: selected.name.replace(/\.[^/.]+$/, "") }));
      }
    }
  }, [formData.title]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 100 * 1024 * 1024,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({ title: "ファイルが選択されていません", description: "共有するファイルをアップロードしてください。", variant: "destructive" });
      return;
    }
    if (!formData.title.trim()) {
      toast({ title: "タイトルが必要です", description: "投稿にタイトルをつけてください。", variant: "destructive" });
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", formData.title);
    fd.append("description", formData.description);
    fd.append("category", formData.category);
    if (user) {
      fd.append("authorName", user.username);
      fd.append("authorId", String(user.id));
    }
    if (thumbnail) {
      fd.append("thumbnail", thumbnail, "thumbnail.jpg");
    }

    setUploading(true);
    setProgress(0);
    setDone(false);

    const xhr = new XMLHttpRequest();
    xhrRef.current = xhr;

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        setDone(true);
        const post = JSON.parse(xhr.responseText);
        queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
        toast({ title: "投稿しました！", description: "ファイルが共有されました。" });
        setTimeout(() => setLocation(`/posts/${post.id}`), 500);
      } else {
        let msg = "アップロード中にエラーが発生しました";
        try { msg = JSON.parse(xhr.responseText).error || msg; } catch {}
        toast({ title: "アップロード失敗", description: msg, variant: "destructive" });
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      toast({ title: "アップロード失敗", description: "通信エラーが発生しました", variant: "destructive" });
    };

    xhr.open("POST", `${BASE}/api/posts`);
    xhr.send(fd);
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">投稿する</h1>
          <p className="mt-2 text-muted-foreground">
            ShareHubにコンテンツを共有しましょう。
            {user && <span className="font-medium text-foreground"> {user.username}として投稿</span>}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-card border border-border shadow-sm p-6 sm:p-8 rounded-2xl">

          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              ファイル <span className="text-red-500">*</span>
            </label>
            {!file ? (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-10 text-center transition-all duration-200 cursor-pointer ${
                  isDragActive
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}
              >
                <input {...getInputProps()} />
                <ArrowUpFromLine className={`w-10 h-10 mx-auto mb-3 ${isDragActive ? "text-primary" : "text-muted-foreground"}`} />
                <p className="text-base font-medium text-foreground">
                  {isDragActive ? "ここにドロップ" : "ドラッグ＆ドロップでアップロード"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">またはクリックしてファイルを選択</p>
                <p className="text-xs text-muted-foreground/70 mt-3">最大ファイルサイズ: 100MB</p>
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-muted border border-border rounded-xl p-4 flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-lg bg-background flex items-center justify-center text-primary shadow-sm">
                  <File className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  {formData.category === "video" && (
                    <p className="text-xs text-primary mt-0.5">{thumbnail ? "✓ サムネイル取得済み" : "サムネイル取得中..."}</p>
                  )}
                </div>
                {!uploading && (
                  <button
                    type="button"
                    onClick={() => { setFile(null); setThumbnail(null); }}
                    className="p-2 hover:bg-background rounded-full transition-colors text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </motion.div>
            )}
          </div>

          <div className="space-y-5">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-foreground mb-2">
                タイトル <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(f => ({ ...f, title: e.target.value }))}
                placeholder="コンテンツのタイトル"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-foreground mb-2">
                カテゴリ <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData(f => ({ ...f, category: e.target.value }))}
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none appearance-none"
              >
                {CATEGORIES.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-foreground mb-2">
                説明（任意）
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(f => ({ ...f, description: e.target.value }))}
                placeholder="このコンテンツについて説明してください"
                rows={4}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none outline-none"
              />
            </div>
          </div>

          {/* Progress bar */}
          <AnimatePresence>
            {uploading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                <div className="flex justify-between text-xs font-medium text-muted-foreground">
                  <span>アップロード中...</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={uploading || !file || done}
              className="px-8 py-3 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-semibold rounded-full text-sm transition-all shadow-sm"
            >
              {done ? (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>完了！</span>
                </div>
              ) : uploading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{progress}% アップロード中</span>
                </div>
              ) : (
                "投稿する"
              )}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
