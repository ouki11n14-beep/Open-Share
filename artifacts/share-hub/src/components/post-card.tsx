import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Play, Pause, CheckCircle } from "lucide-react";
import type { Post } from "@workspace/api-client-react";
import { useState, useRef } from "react";

interface PostCardProps {
  post: Post;
}

const CATEGORY_LABELS: Record<string, string> = {
  code: "コード",
  image: "画像",
  video: "動画",
  audio: "音楽",
};

let globalAudio: HTMLAudioElement | null = null;
let setGlobalPlayingId: ((id: number | null) => void) | null = null;

export function PostCard({ post }: PostCardProps) {
  const isImage = post.category === "image";
  const isAudio = post.category === "audio";
  const isVideo = post.category === "video";
  const isCode = post.category === "code";

  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }

    if (globalAudio && globalAudio !== audioRef.current) {
      globalAudio.pause();
      if (setGlobalPlayingId) setGlobalPlayingId(null);
    }

    if (!audioRef.current) {
      audioRef.current = new Audio(post.fileUrl);
      audioRef.current.onended = () => setIsPlaying(false);
      audioRef.current.onpause = () => setIsPlaying(false);
    }

    globalAudio = audioRef.current;
    setGlobalPlayingId = setIsPlaying as any;
    audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
  };

  const postAny = post as any;
  const thumbnailUrl: string | null = postAny.thumbnailUrl ?? null;
  const verifiedAt = postAny.verifiedAt ?? null;
  const verificationReason: string | null = postAny.verificationReason ?? null;
  const authorVerifiedAt = postAny.authorVerifiedAt ?? null;
  const authorVerificationReason: string | null = postAny.authorVerificationReason ?? null;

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
        <div
          className={`w-full h-full flex items-center justify-center relative transition-all duration-300 ${
            isPlaying
              ? "bg-gradient-to-br from-primary/20 to-primary/5"
              : "bg-gradient-to-br from-indigo-100 to-purple-100"
          }`}
        >
          {thumbnailUrl ? (
            <img src={thumbnailUrl} alt="thumbnail" className="w-full h-full object-cover opacity-60 absolute inset-0" />
          ) : null}
          <div
            onClick={handlePlayClick}
            className={`relative z-10 w-16 h-16 rounded-full shadow-md flex items-center justify-center cursor-pointer transition-all duration-200 ${
              isPlaying
                ? "bg-primary text-primary-foreground scale-110"
                : "bg-white/80 backdrop-blur-md text-primary hover:scale-105"
            }`}
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
          </div>
          {isPlaying && (
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1 items-end h-5">
              {[1, 2, 3, 4].map(i => (
                <div
                  key={i}
                  className="w-1 bg-primary rounded-full animate-pulse"
                  style={{
                    height: `${8 + i * 3}px`,
                    animationDelay: `${i * 0.1}s`,
                    animationDuration: `${0.5 + i * 0.1}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      );
    }
    if (isVideo) {
      if (thumbnailUrl) {
        return (
          <div className="w-full h-full relative overflow-hidden">
            <img src={thumbnailUrl} alt="thumbnail" className="w-full h-full object-cover" loading="lazy" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <div className="w-14 h-14 rounded-full bg-black/50 flex items-center justify-center text-white backdrop-blur-sm">
                <Play className="w-5 h-5 ml-1" />
              </div>
            </div>
          </div>
        );
      }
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
      <div className={`group block h-full bg-card rounded-2xl border shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden cursor-pointer ${
        isPlaying ? "border-primary/40 ring-2 ring-primary/20" : "border-border"
      }`}>
        <div className="h-44 w-full relative border-b border-border/50">
          {renderThumbnail()}
          <div className="absolute top-3 right-3">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-background/90 text-foreground backdrop-blur-md tracking-wide shadow-sm">
              {CATEGORY_LABELS[post.category] ?? post.category}
            </span>
          </div>
          {verifiedAt && (
            <div className="absolute top-3 left-3">
              <span className="px-2 py-1 rounded-full text-[10px] font-semibold bg-emerald-500 text-white flex items-center gap-1 shadow-sm">
                <CheckCircle className="w-3 h-3" /> 認証済
              </span>
            </div>
          )}
        </div>

        <div className="p-4 flex flex-col h-[calc(100%-11rem)] justify-between">
          <div>
            <h3 className="font-semibold text-[17px] text-foreground line-clamp-1 leading-tight mb-1 group-hover:text-primary transition-colors">
              {post.title}
            </h3>
            <p className="text-[13px] text-muted-foreground line-clamp-1 mb-2">
              {post.description || "説明なし"}
            </p>
          </div>

          <div className="flex items-center justify-between mt-auto">
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-xs font-medium text-foreground truncate max-w-[110px]">
                  {post.authorName || "匿名"}
                </span>
                {authorVerifiedAt && (
                  <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0" />
                )}
              </div>
              {authorVerifiedAt && authorVerificationReason && (
                <span className="text-[10px] text-muted-foreground line-clamp-1 max-w-[140px]">
                  {authorVerificationReason}
                </span>
              )}
              <span className="text-[11px] text-muted-foreground">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: ja })}
              </span>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              isPlaying
                ? "bg-primary text-primary-foreground"
                : "bg-primary text-primary-foreground"
            }`}>
              {isAudio && isPlaying ? "再生中" : "入手"}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
