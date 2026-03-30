import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useDropzone } from "react-dropzone";
import { Layout } from "@/components/layout";
import { useAppCreatePost } from "@/hooks/use-hub";
import { UploadCloud, File, X, Loader2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const CATEGORIES = ["code", "image", "video", "audio", "other"] as const;

export default function Upload() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createPost = useAppCreatePost();

  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "other",
    authorName: "",
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selected = acceptedFiles[0];
      setFile(selected);
      
      // Auto-detect category
      const type = selected.type;
      if (type.startsWith("image/")) setFormData(f => ({ ...f, category: "image" }));
      else if (type.startsWith("video/")) setFormData(f => ({ ...f, category: "video" }));
      else if (type.startsWith("audio/")) setFormData(f => ({ ...f, category: "audio" }));
      else if (type.startsWith("text/") || selected.name.match(/\.(js|ts|py|html|css|json|md|rs|go|c|cpp)$/i)) {
        setFormData(f => ({ ...f, category: "code" }));
      }
      
      if (!formData.title) {
        // Remove extension for default title
        setFormData(f => ({ ...f, title: selected.name.replace(/\.[^/.]+$/, "") }));
      }
    }
  }, [formData.title]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({ title: "No file selected", description: "Please upload a file to share.", variant: "destructive" });
      return;
    }
    if (!formData.title.trim()) {
      toast({ title: "Title required", description: "Please give your post a title.", variant: "destructive" });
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

      toast({ title: "Success!", description: "Your file has been shared." });
      setLocation(`/posts/${response.id}`);
    } catch (error: any) {
      toast({ 
        title: "Upload failed", 
        description: error.message || "Something went wrong during upload", 
        variant: "destructive" 
      });
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-display font-bold text-foreground">Share Something New</h1>
          <p className="mt-3 text-muted-foreground text-lg">No account needed. Just upload and share with the world.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 glass-panel p-8 md:p-10 rounded-3xl">
          
          {/* File Dropzone */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">File Asset <span className="text-primary">*</span></label>
            {!file ? (
              <div 
                {...getRootProps()} 
                className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer ${
                  isDragActive 
                    ? "border-primary bg-primary/5 shadow-glow" 
                    : "border-white/10 hover:border-primary/50 hover:bg-white/5"
                }`}
              >
                <input {...getInputProps()} />
                <UploadCloud className={`w-12 h-12 mx-auto mb-4 ${isDragActive ? "text-primary" : "text-muted-foreground"}`} />
                <p className="text-lg font-medium text-foreground">
                  {isDragActive ? "Drop file here" : "Drag & drop a file here"}
                </p>
                <p className="text-sm text-muted-foreground mt-2">or click to browse from your device</p>
                <p className="text-xs text-muted-foreground/70 mt-4">Max file size: 50MB</p>
              </div>
            ) : (
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="relative bg-white/5 border border-primary/30 rounded-2xl p-6 flex items-center gap-4 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-50" />
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary relative z-10">
                  <File className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0 relative z-10">
                  <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="p-2 bg-black/40 hover:bg-destructive/80 text-white rounded-full transition-colors relative z-10"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-foreground mb-2">Title <span className="text-primary">*</span></label>
                <input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(f => ({ ...f, title: e.target.value }))}
                  placeholder="Give it a catchy name"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-foreground mb-2">Category <span className="text-primary">*</span></label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData(f => ({ ...f, category: e.target.value }))}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none"
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="authorName" className="block text-sm font-medium text-foreground mb-2">Author Name (Optional)</label>
                <input
                  id="authorName"
                  type="text"
                  value={formData.authorName}
                  onChange={(e) => setFormData(f => ({ ...f, authorName: e.target.value }))}
                  placeholder="Anonymous"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-foreground mb-2">Description (Optional)</label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(f => ({ ...f, description: e.target.value }))}
                placeholder="What is this? How do you use it?"
                rows={9}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex justify-end">
            <button
              type="submit"
              disabled={createPost.isPending || !file}
              className="group flex items-center gap-2 px-8 py-4 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-glow"
            >
              {createPost.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <span>Publish to ShareHub</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
