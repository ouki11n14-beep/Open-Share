import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Play, Pause, CheckCircle, Download } from "lucide-react";
import type { Post } from "@workspace/api-client-react";
import { useState, useRef } from "react";

interface PostCardProps {
  post: Post;
  viewMode?: "card" | "list";
}

const CATEGORY_LABELS: Record<string, string> = {
  code: "コード",
  image: "画像",
  video: "動画",
  audio: "音楽",
};

const CATEGORY_COLORS: Record<string, string> = {
  code: "rgba(88,86,214,0.85)",
  image: "rgba(48,209,88,0.85)",
  video: "rgba(255,69,58,0.85)",
  audio: "rgba(0,122,255,0.85)",
};

let globalAudio: HTMLAudioElement | null = null;
let setGlobalPlayingId: ((id: number | null) => void) | null = null;

export function PostCard({ post, viewMode = "card" }: PostCardProps) {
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

  const badgeLabel = verificationReason || "認証済";

  const renderThumbnail = (compact = false) => {
    const size = compact ? "h-full w-full" : "w-full h-full";
    if (isImage) {
      return (
        <div className={`${size} overflow-hidden`}>
          <img src={post.fileUrl} alt={post.title} className="w-full h-full object-cover" loading="lazy" />
        </div>
      );
    }
    if (isAudio) {
      return (
        <div
          className={`${size} flex items-center justify-center relative overflow-hidden transition-all duration-300`}
          style={{
            background: isPlaying
              ? "linear-gradient(135deg, rgba(0,122,255,0.3) 0%, rgba(88,86,214,0.2) 100%)"
              : "linear-gradient(135deg, rgba(88,86,214,0.2) 0%, rgba(0,122,255,0.1) 100%)"
          }}
        >
          {thumbnailUrl && (
            <img src={thumbnailUrl} alt="thumbnail" className="absolute inset-0 w-full h-full object-cover opacity-30" />
          )}
          <div
            onClick={handlePlayClick}
            className="relative z-10 w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95"
            style={{
              background: isPlaying
                ? "linear-gradient(135deg, #007AFF, #5856D6)"
                : "rgba(255,255,255,0.15)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.2)"
            }}
          >
            {isPlaying
              ? <Pause className="w-5 h-5 text-white" />
              : <Play className="w-5 h-5 text-white ml-0.5" />
            }
          </div>
          {isPlaying && (
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-0.5 items-end h-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div
                  key={i}
                  className="w-0.5 bg-white/60 rounded-full"
                  style={{
                    height: `${6 + (i % 3) * 5}px`,
                    animation: `pulse ${0.4 + i * 0.08}s ease-in-out infinite alternate`,
                    animationDelay: `${i * 0.07}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      );
    }
    if (isVideo) {
      return (
        <div className={`${size} relative overflow-hidden`}>
          {thumbnailUrl ? (
            <img src={thumbnailUrl} alt="thumbnail" className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, rgba(255,69,58,0.15) 0%, rgba(255,149,0,0.1) 100%)" }}>
              <span className="text-3xl">🎬</span>
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)" }}>
              <Play className="w-4 h-4 text-white ml-0.5" />
            </div>
          </div>
        </div>
      );
    }
    if (isCode) {
      return (
        <div className={`${size} p-3 relative overflow-hidden`}
          style={{ background: "linear-gradient(135deg, rgba(88,86,214,0.15) 0%, rgba(30,30,30,0.8) 100%)" }}>
          <div className="flex gap-1 mb-2">
            <div className="w-2 h-2 rounded-full bg-red-500/70" />
            <div className="w-2 h-2 rounded-full bg-yellow-500/70" />
            <div className="w-2 h-2 rounded-full bg-green-500/70" />
          </div>
          <div className="font-mono text-[10px] text-purple-300/80 leading-relaxed">
            <span className="text-pink-400/90">const</span>{" "}
            <span className="text-yellow-300/80">{post.title.replace(/\s+/g, '').slice(0, 12)}</span>{" "}
            <span className="text-white/50">= () =&gt; {"{"}</span>
            <br />
            <span className="text-white/30">&nbsp;&nbsp;{"// ..."}</span>
            <br />
            <span className="text-white/50">{"}"}</span>
          </div>
        </div>
      );
    }
    return (
      <div className={`${size} flex items-center justify-center`}
        style={{ background: "rgba(255,255,255,0.03)" }}>
        <span className="text-3xl opacity-60">📄</span>
      </div>
    );
  };

  if (viewMode === "list") {
    return (
      <Link href={`/posts/${post.id}`}>
        <div className="group flex items-center gap-4 p-3 rounded-2xl transition-all duration-200 cursor-pointer"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.07)";
            (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.12)";
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.04)";
            (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.07)";
          }}
        >
          <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 relative">
            {renderThumbnail(true)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="font-semibold text-[14px] text-white line-clamp-1 leading-tight group-hover:text-primary transition-colors">
                {post.title}
              </h3>
              {verifiedAt && (
                <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[9px] font-bold text-white"
                  style={{ background: "linear-gradient(135deg, #30D158, #00C896)" }}>
                  {badgeLabel}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-white/40">{post.authorName || "匿名"}</span>
              {authorVerifiedAt && <CheckCircle className="w-2.5 h-2.5 text-emerald-400 shrink-0" />}
              <span className="text-[11px] text-white/25">·</span>
              <span className="text-[11px] text-white/35">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: ja })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAudio && (
              <button
                onClick={handlePlayClick}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
                style={{ background: isPlaying ? "linear-gradient(135deg,#007AFF,#5856D6)" : "rgba(255,255,255,0.1)" }}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 text-white" /> : <Play className="w-3.5 h-3.5 text-white ml-0.5" />}
              </button>
            )}
            <span className="text-[10px] font-semibold px-2 py-1 rounded-full text-white"
              style={{ background: CATEGORY_COLORS[post.category] ?? "rgba(255,255,255,0.2)" }}>
              {CATEGORY_LABELS[post.category] ?? post.category}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/posts/${post.id}`}>
      <div
        className="group block rounded-2xl overflow-hidden cursor-pointer transition-all duration-300"
        style={{
          background: isPlaying
            ? "rgba(0,122,255,0.08)"
            : "rgba(255,255,255,0.04)",
          border: isPlaying
            ? "1px solid rgba(0,122,255,0.3)"
            : "1px solid rgba(255,255,255,0.07)",
          boxShadow: isPlaying ? "0 0 0 2px rgba(0,122,255,0.1)" : "none",
        }}
        onMouseEnter={e => {
          if (!isPlaying) {
            (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.07)";
            (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.12)";
            (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)";
          }
        }}
        onMouseLeave={e => {
          if (!isPlaying) {
            (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.04)";
            (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.07)";
            (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
          }
        }}
      >
        <div className="h-40 w-full relative overflow-hidden">
          {renderThumbnail()}
          <div className="absolute top-2.5 right-2.5">
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-white"
              style={{ background: CATEGORY_COLORS[post.category] ?? "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}>
              {CATEGORY_LABELS[post.category] ?? post.category}
            </span>
          </div>
          {verifiedAt && (
            <div className="absolute top-2.5 left-2.5">
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-white flex items-center gap-1"
                style={{ background: "linear-gradient(135deg, #30D158, #00C896)", backdropFilter: "blur(8px)" }}>
                <CheckCircle className="w-2.5 h-2.5" /> {badgeLabel}
              </span>
            </div>
          )}
        </div>

        <div className="p-3.5 flex flex-col gap-2.5">
          <div>
            <h3 className="font-semibold text-[14px] text-white line-clamp-1 leading-tight group-hover:text-primary transition-colors">
              {post.title}
            </h3>
            {post.description && (
              <p className="text-[11px] text-white/40 line-clamp-1 mt-0.5">
                {post.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1 min-w-0">
                <span className="text-[11px] font-medium text-white/60 truncate max-w-[90px]">
                  {post.authorName || "匿名"}
                </span>
                {authorVerifiedAt && (
                  <CheckCircle className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                )}
              </div>
              {authorVerifiedAt && authorVerificationReason && (
                <span className="text-[9px] text-white/30 truncate max-w-[110px]">
                  {authorVerificationReason}
                </span>
              )}
              <span className="text-[10px] text-white/30">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: ja })}
              </span>
            </div>

            {isAudio ? (
              <button
                onClick={handlePlayClick}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-white transition-all active:scale-95"
                style={isPlaying
                  ? { background: "linear-gradient(135deg, #007AFF, #5856D6)" }
                  : { background: "rgba(0,122,255,0.2)", border: "1px solid rgba(0,122,255,0.3)" }
                }
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
                {isPlaying ? "停止" : "再生"}
              </button>
            ) : (
              <div className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold text-white"
                style={{ background: "rgba(0,122,255,0.2)", border: "1px solid rgba(0,122,255,0.3)" }}>
                <Download className="w-2.5 h-2.5" />
                入手
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
