import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { useGetPost, useListComments } from "@workspace/api-client-react";
import { useAppToggleLike, useAppCreateComment, useAppDeletePost } from "@/hooks/use-hub";
import { Layout } from "@/components/layout";
import { FilePreview } from "@/components/file-preview";
import { formatDistanceToNow, format } from "date-fns";
import { ja } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/context/UserContext";
import {
  Heart, Trash2, ChevronLeft,
  Share2, Loader2, CheckCircle, Download
} from "lucide-react";

const LIKED_KEY = "sharehub_liked_posts";

function getLikedSet(): Set<number> {
  try {
    const raw = localStorage.getItem(LIKED_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as number[]);
  } catch { return new Set(); }
}

function saveLikedPost(id: number) {
  const s = getLikedSet();
  s.add(id);
  localStorage.setItem(LIKED_KEY, JSON.stringify([...s]));
}

export default function PostDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, isAdmin } = useUser();

  const { data: post, isLoading, isError } = useGetPost(id);
  const { data: comments } = useListComments(id);

  const toggleLike = useAppToggleLike();
  const createComment = useAppCreateComment();
  const deletePost = useAppDeletePost();

  const [commentText, setCommentText] = useState("");
  const [commentAuthor, setCommentAuthor] = useState(user?.username || "");
  const [hasLiked, setHasLiked] = useState(() => getLikedSet().has(id));

  const postAny = post as any;
  const authorId = postAny?.authorId ?? null;
  const verifiedAt = postAny?.verifiedAt ?? null;
  const verificationReason = postAny?.verificationReason ?? null;
  const thumbnailUrl = postAny?.thumbnailUrl ?? null;
  const authorVerifiedAt = postAny?.authorVerifiedAt ?? null;
  const authorVerificationReason = postAny?.authorVerificationReason ?? null;

  const badgeLabel = verificationReason || "認証済";
  const canDelete = isAdmin || (user && authorId && user.id === authorId);

  const handleLike = async () => {
    if (!post) return;
    if (hasLiked) {
      toast({ title: "すでにいいね済みです" });
      return;
    }
    try {
      await toggleLike.mutateAsync(id, { action: "like" });
      setHasLiked(true);
      saveLikedPost(id);
    } catch (err) {
      toast({ title: "いいねに失敗しました", variant: "destructive" });
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await createComment.mutateAsync(id, {
        content: commentText,
        authorName: commentAuthor || undefined,
      });
      setCommentText("");
      toast({ title: "コメントを投稿しました" });
    } catch (err) {
      toast({ title: "コメントの投稿に失敗しました", variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (!confirm("この投稿を削除しますか？この操作は取り消せません。")) return;
    try {
      await deletePost.mutateAsync(id);
      toast({ title: "投稿を削除しました" });
      setLocation("/");
    } catch (err: any) {
      const msg = err?.message || "削除に失敗しました";
      toast({ title: msg, variant: "destructive" });
    }
  };

  const handleDownload = () => {
    if (!post) return;
    const a = document.createElement('a');
    a.href = post.fileUrl;
    a.download = post.title;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast({ title: "ダウンロードを開始しました" });
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "リンクをコピーしました" });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (isError || !post) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold mb-3 text-white">投稿が見つかりません</h2>
          <p className="text-white/40 mb-6">お探しのコンテンツは削除されたか、存在しない可能性があります。</p>
          <button
            onClick={() => setLocation("/")}
            className="px-6 py-2.5 rounded-full text-sm font-semibold text-white transition-all"
            style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            一覧に戻る
          </button>
        </div>
      </Layout>
    );
  }

  const fileSizeStr = post.fileSize > 1024 * 1024
    ? `${(post.fileSize / 1024 / 1024).toFixed(1)} MB`
    : `${(post.fileSize / 1024).toFixed(1)} KB`;

  const CATEGORY_LABELS: Record<string, string> = {
    code: "コード", image: "画像", video: "動画", audio: "音楽・オーディオ",
  };

  const glassCard = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    backdropFilter: "blur(20px)",
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-1 text-white/50 hover:text-white mb-6 transition-colors w-fit text-[13px] font-medium"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>一覧に戻る</span>
        </button>

        <div className="rounded-3xl p-5 sm:p-7 mb-8" style={glassCard}>
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-2xl overflow-hidden flex items-center justify-center"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
              {post.category === "image" ? (
                <img src={post.fileUrl} alt="サムネイル" className="w-full h-full object-cover" />
              ) : thumbnailUrl ? (
                <img src={thumbnailUrl} alt="サムネイル" className="w-full h-full object-cover" />
              ) : post.category === "code" ? (
                <div className="text-4xl">👨‍💻</div>
              ) : post.category === "audio" ? (
                <div className="text-4xl">🎵</div>
              ) : post.category === "video" ? (
                <div className="text-4xl">🎬</div>
              ) : (
                <div className="text-4xl">📄</div>
              )}
            </div>

            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                    {post.title}
                  </h1>
                  {verifiedAt && (
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white"
                      style={{ background: "linear-gradient(135deg, #30D158, #00C896)" }}>
                      <CheckCircle className="w-3 h-3" /> {badgeLabel}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mb-1">
                  <p className="text-white/55 text-[13px] font-medium">{post.authorName || "匿名"}</p>
                  {authorVerifiedAt && <CheckCircle className="w-3 h-3 text-emerald-400" />}
                </div>
                {authorVerifiedAt && authorVerificationReason && (
                  <p className="text-[11px] text-white/35 mb-1">{authorVerificationReason}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 mt-5">
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-[13px] text-white transition-all hover:opacity-90 active:scale-95"
                  style={{ background: "linear-gradient(135deg, #007AFF, #5856D6)" }}
                >
                  <Download className="w-4 h-4" />
                  入手
                </button>

                <button
                  onClick={handleLike}
                  disabled={toggleLike.isPending}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-full font-semibold text-[13px] transition-all active:scale-95"
                  style={hasLiked
                    ? { background: "rgba(255,59,48,0.15)", border: "1px solid rgba(255,59,48,0.3)", color: "#FF3B30" }
                    : { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }
                  }
                  title={hasLiked ? "いいね済み" : "いいね"}
                >
                  <Heart className={`w-4 h-4 transition-all ${hasLiked ? "fill-current text-red-500" : ""} ${toggleLike.isPending ? "animate-pulse" : ""}`} />
                  <span>{post.likesCount}</span>
                </button>

                <button
                  onClick={handleCopyLink}
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:opacity-80 active:scale-95"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.09)" }}
                  title="リンクをコピー"
                >
                  <Share2 className="w-4 h-4 text-white/60" />
                </button>

                {canDelete && (
                  <button
                    onClick={handleDelete}
                    className="w-10 h-10 rounded-full flex items-center justify-center ml-auto sm:ml-0 transition-all hover:opacity-80 active:scale-95"
                    style={{ background: "rgba(255,59,48,0.1)", border: "1px solid rgba(255,59,48,0.2)" }}
                    title="削除"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl p-4 sm:p-6" style={glassCard}>
            <FilePreview
              url={post.fileUrl}
              type={post.fileType}
              name={post.title}
              category={post.category}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              {post.description && (
                <section className="rounded-3xl p-5 sm:p-6" style={glassCard}>
                  <h2 className="text-[15px] font-bold text-white mb-3">説明</h2>
                  <p className="text-white/55 text-[13px] leading-relaxed whitespace-pre-wrap">{post.description}</p>
                </section>
              )}

              <section className="rounded-3xl p-5 sm:p-6" style={glassCard}>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-[15px] font-bold text-white">コメント</h2>
                  <div className="text-white/30 text-[12px]">{post.commentsCount}件</div>
                </div>

                <form onSubmit={handleCommentSubmit} className="mb-6 space-y-3">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="コメントを書く..."
                    rows={3}
                    className="w-full rounded-xl px-4 py-3 text-[13px] text-white placeholder:text-white/25 resize-none outline-none transition-all"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                    onFocus={e => (e.target as HTMLTextAreaElement).style.borderColor = "rgba(0,122,255,0.4)"}
                    onBlur={e => (e.target as HTMLTextAreaElement).style.borderColor = "rgba(255,255,255,0.08)"}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="text"
                      value={commentAuthor}
                      onChange={(e) => setCommentAuthor(e.target.value)}
                      placeholder="ニックネーム（任意）"
                      className="rounded-lg px-3 py-2 text-[12px] text-white placeholder:text-white/25 outline-none flex-1 max-w-[180px] transition-all"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                    />
                    <button
                      type="submit"
                      disabled={createComment.isPending || !commentText.trim()}
                      className="px-5 py-2 rounded-full text-[12px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40 active:scale-95"
                      style={{ background: "linear-gradient(135deg,#007AFF,#5856D6)" }}
                    >
                      {createComment.isPending ? "送信中..." : "送信"}
                    </button>
                  </div>
                </form>

                <div className="space-y-3">
                  {comments?.length === 0 ? (
                    <p className="text-center text-white/30 text-[13px] py-8">
                      まだコメントがありません
                    </p>
                  ) : (
                    comments?.map(comment => (
                      <div key={comment.id} className="p-4 rounded-xl"
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-[13px] text-white/80">{comment.authorName || "匿名"}</span>
                          <span className="text-[11px] text-white/30">
                            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: ja })}
                          </span>
                        </div>
                        <p className="text-[13px] text-white/55 whitespace-pre-wrap">{comment.content}</p>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            <div className="md:col-span-1">
              <section className="rounded-3xl p-5" style={glassCard}>
                <h2 className="text-[15px] font-bold text-white mb-4">情報</h2>
                <div className="space-y-0 text-[13px]">
                  {[
                    { label: "投稿者", value: post.authorName || "匿名" },
                    { label: "ファイルサイズ", value: fileSizeStr },
                    { label: "カテゴリ", value: CATEGORY_LABELS[post.category] ?? post.category },
                    { label: "投稿日", value: format(new Date(post.createdAt), "yyyy年M月d日", { locale: ja }) },
                    { label: "いいね", value: String(post.likesCount) },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center py-2.5"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <span className="text-white/35">{label}</span>
                      <span className="font-medium text-white/70">{value}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
