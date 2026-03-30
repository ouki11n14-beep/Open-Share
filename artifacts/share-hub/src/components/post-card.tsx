import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Code2, Image as ImageIcon, Video, Music, Play } from "lucide-react";
import type { Post } from "@workspace/api-client-react";

interface PostCardProps {
  post: Post;
}

const CATEGORY_LABELS: Record<string, string> = {
  code: "コード",
  image: "画像",
  video: "動画",
  audio: "音楽",
};

export function PostCard({ post }: PostCardProps) {
  const isImage = post.category === "image";
  const isAudio = post.category === "audio";
  const isVideo = post.category === "video";
  const isCode = post.category === "code";

  const renderThumbnail = () => {
    if (isImage) {
      return (
        <div className="w-full h-full bg-muted flex items-center justify-center overflow-hidden">
          <img src={post.fileUrl} alt={post.title} className="w-full h-full object-cover" loading="lazy" />
        </div>
      );
    }
    if (isAudio) {
      return (
        <div className="w-full h-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center relative">
          <div className="w-16 h-16 rounded-full bg-white/80 shadow-sm flex items-center justify-center backdrop-blur-md text-primary">
            <Play className="w-6 h-6 ml-1" />
          </div>
        </div>
      );
    }
    if (isVideo) {
      return (
        <div className="w-full h-full bg-muted flex items-center justify-center relative overflow-hidden">
          <video src={post.fileUrl} className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-black/40 flex items-center justify-center text-white backdrop-blur-sm">
              <Play className="w-5 h-5 ml-1" />
            </div>
          </div>
        </div>
      );
    }
    if (isCode) {
      return (
        <div className="w-full h-full bg-[#1e1e1e] flex flex-col p-4 relative overflow-hidden">
          <div className="flex gap-1.5 mb-3">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
          </div>
          <div className="font-mono text-xs text-blue-400 opacity-80 flex-1">
            <span className="text-pink-400">const</span> <span className="text-yellow-200">{post.title.replace(/\s+/g, '')}</span> = <span className="text-blue-300">()</span> <span className="text-pink-400">{'=>'}</span> {'{'}
            <br />
            &nbsp;&nbsp;<span className="text-green-300">// {post.fileName}</span>
            <br />
            {'}'}
          </div>
        </div>
      );
    }

    return (
      <div className="w-full h-full bg-muted flex items-center justify-center">
        <div className="text-muted-foreground/50 font-medium text-sm">プレビューなし</div>
      </div>
    );
  };

  return (
    <Link href={`/posts/${post.id}`}>
      <div className="group block h-full bg-card rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden cursor-pointer">
        <div className="h-44 w-full relative border-b border-border/50">
          {renderThumbnail()}
          <div className="absolute top-3 right-3">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-background/90 text-foreground backdrop-blur-md tracking-wide shadow-sm">
              {CATEGORY_LABELS[post.category] ?? post.category}
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col h-[calc(100%-11rem)] justify-between">
          <div>
            <h3 className="font-semibold text-[17px] text-foreground line-clamp-1 leading-tight mb-1 group-hover:text-primary transition-colors">
              {post.title}
            </h3>
            <p className="text-[13px] text-muted-foreground line-clamp-1 mb-4">
              {post.description || "説明なし"}
            </p>
          </div>

          <div className="flex items-center justify-between mt-auto">
            <div className="flex flex-col">
              <span className="text-xs font-medium text-foreground truncate max-w-[120px]">
                {post.authorName || "匿名"}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: ja })}
              </span>
            </div>
            <div className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
              入手
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
