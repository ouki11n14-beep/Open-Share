import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useDropzone } from "react-dropzone";
import { Layout } from "@/components/layout";
import { useAppCreatePost } from "@/hooks/use-hub";
import { ArrowUpFromLine, File, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const CATEGORIES = [
  { value: "code", label: "コード" },
  { value: "image", label: "画像" },
  { value: "video", label: "動画" },
  { value: "audio", label: "音楽・オーディオ" },
] as const;

export default function Upload() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createPost = useAppCreatePost();

  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "code",
    authorName: "",
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selected = acceptedFiles[0];
      setFile(selected);
      
      const type = selected.type;
      if (type.startsWith("image/")) setFormData(f => ({ ...f, category: "image" }));
      else if (type.startsWith("video/")) setFormData(f => ({ ...f, category: "video" }));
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

    try {
      const response = await createPost.mutateAsync({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        authorName: formData.authorName || undefined,
        file: file,
      });

      toast({ title: "投稿しました！", description: "ファイルが共有されました。" });
      setLocation(`/posts/${response.id}`);
    } catch (error: any) {
      toast({ 
        title: "アップロード失敗", 
        description: error.message || "アップロード中にエラーが発生しました", 
        variant: "destructive" 
      });
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">投稿する</h1>
          <p className="mt-2 text-muted-foreground">ShareHubにコンテンツを共有しましょう。登録不要です。</p>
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
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="p-2 hover:bg-background rounded-full transition-colors text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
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
              <label htmlFor="authorName" className="block text-sm font-semibold text-foreground mb-2">
                投稿者名（任意）
              </label>
              <input
                id="authorName"
                type="text"
                value={formData.authorName}
                onChange={(e) => setFormData(f => ({ ...f, authorName: e.target.value }))}
                placeholder="あなたの名前やニックネーム"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
              />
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

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={createPost.isPending || !file}
              className="px-8 py-3 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-semibold rounded-full text-sm transition-all shadow-sm"
            >
              {createPost.isPending ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>アップロード中...</span>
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
