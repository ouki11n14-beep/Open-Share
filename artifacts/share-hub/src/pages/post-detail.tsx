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
  Share2, Loader2, CheckCircle
} from "lucide-react";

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

  const postAny = post as any;
  const authorId = postAny?.authorId ?? null;
  const verifiedAt = postAny?.verifiedAt ?? null;
  const verificationReason = postAny?.verificationReason ?? null;
  const thumbnailUrl = postAny?.thumbnailUrl ?? null;
  const authorVerifiedAt = postAny?.authorVerifiedAt ?? null;
  const authorVerificationReason = postAny?.authorVerificationReason ?? null;

  const canDelete = isAdmin || (user && authorId && user.id === authorId);

  const handleLike = async () => {
    if (!post) return;
    try {
      await toggleLike.mutateAsync(id, { action: "like" });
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
    a.download = post.fileName;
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
          <h2 className="text-2xl font-bold mb-3">投稿が見つかりません</h2>
          <p className="text-muted-foreground mb-6">お探しのコンテンツは削除されたか、存在しない可能性があります。</p>
          <button onClick={() => setLocation("/")} className="px-6 py-2.5 bg-muted rounded-full text-sm font-semibold hover:bg-muted/80 transition-colors">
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

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-1.5 text-primary hover:opacity-80 mb-6 transition-colors group w-fit text-sm font-medium"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>一覧に戻る</span>
        </button>

        <div className="flex flex-col sm:flex-row gap-6 mb-10 pb-10 border-b border-border">
          <div className="w-32 h-32 shrink-0 bg-muted rounded-2xl border border-border shadow-sm flex items-center justify-center overflow-hidden">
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

          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground leading-tight">
                  {post.title}
                </h1>
                {verifiedAt && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                    <CheckCircle className="w-3.5 h-3.5" /> 認証済
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 mb-1">
                <p className="text-muted-foreground text-sm font-medium">
                  {post.authorName || "匿名"}
                </p>
                {authorVerifiedAt && (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                )}
              </div>
              {authorVerifiedAt && authorVerificationReason && (
                <p className="text-xs text-muted-foreground mb-1">{authorVerificationReason}</p>
              )}
              {verificationReason && (
                <p className="text-xs text-muted-foreground italic">{verificationReason}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-4">
              <button
                onClick={handleDownload}
                className="px-8 py-2 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors shadow-sm"
              >
                入手
              </button>
              <button
                onClick={handleLike}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors"
                title="いいね"
              >
                <Heart className={`w-4 h-4 ${toggleLike.isPending ? 'animate-pulse' : ''}`} />
              </button>
              <button
                onClick={handleCopyLink}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors"
                title="リンクをコピー"
              >
                <Share2 className="w-4 h-4" />
              </button>
              {canDelete && (
                <button
                  onClick={handleDelete}
                  className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-destructive hover:bg-destructive/10 transition-colors ml-auto sm:ml-0"
                  title="削除"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-10">
          <div className="bg-muted/30 rounded-3xl p-4 sm:p-6 border border-border shadow-sm">
            <FilePreview
              url={post.fileUrl}
              type={post.fileType}
              name={post.fileName}
              category={post.category}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="md:col-span-2 space-y-10">
              {post.description && (
                <section>
                  <h2 className="text-xl font-bold mb-4">説明</h2>
                  <div className="prose prose-sm max-w-none text-foreground/80">
                    <p className="whitespace-pre-wrap leading-relaxed">{post.description}</p>
                  </div>
                </section>
              )}

              <section className="pt-8 border-t border-border">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">コメント</h2>
                  <div className="text-muted-foreground text-sm font-medium">{post.commentsCount}件</div>
                </div>

                <form onSubmit={handleCommentSubmit} className="mb-8 space-y-4 bg-muted/50 p-5 rounded-2xl">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="コメントを書く..."
                    rows={3}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none outline-none"
                  />
                  <div className="flex items-center justify-between gap-4">
                    <input
                      type="text"
                      value={commentAuthor}
                      onChange={(e) => setCommentAuthor(e.target.value)}
                      placeholder="ニックネーム（任意）"
                      className="bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary outline-none flex-1 max-w-[200px]"
                    />
                    <button
                      type="submit"
                      disabled={createComment.isPending || !commentText.trim()}
                      className="px-6 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-full hover:bg-primary/90 transition-all disabled:opacity-50"
                    >
                      {createComment.isPending ? "送信中..." : "送信"}
                    </button>
                  </div>
                </form>

                <div className="space-y-4">
                  {comments?.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      まだコメントがありません。最初のコメントを書いてみましょう！
                    </p>
                  ) : (
                    comments?.map(comment => (
                      <div key={comment.id} className="p-4 rounded-xl bg-muted/30 border border-border/50">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-sm text-foreground">{comment.authorName || "匿名"}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: ja })}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/80 whitespace-pre-wrap">{comment.content}</p>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            <div className="md:col-span-1">
              <section>
                <h2 className="text-xl font-bold mb-4">情報</h2>
                <div className="space-y-4 text-sm bg-muted/20 p-5 rounded-2xl border border-border/50">
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">投稿者</span>
                    <span className="font-medium text-foreground">{post.authorName || "匿名"}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">ファイルサイズ</span>
                    <span className="font-medium text-foreground">{fileSizeStr}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">カテゴリ</span>
                    <span className="font-medium text-foreground">{CATEGORY_LABELS[post.category] ?? post.category}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">投稿日</span>
                    <span className="font-medium text-foreground">{format(new Date(post.createdAt), "yyyy年M月d日", { locale: ja })}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">いいね</span>
                    <span className="font-medium text-foreground">{post.likesCount}</span>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
