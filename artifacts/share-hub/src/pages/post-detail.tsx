import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { useGetPost, useListComments } from "@workspace/api-client-react";
import { useAppToggleLike, useAppCreateComment, useAppDeletePost } from "@/hooks/use-hub";
import { Layout } from "@/components/layout";
import { FilePreview } from "@/components/file-preview";
import { formatDistanceToNow, format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { 
  Heart, Download, MessageSquare, Trash2, ChevronLeft, 
  User, Calendar, HardDrive, Share2, Loader2, Link as LinkIcon
} from "lucide-react";

export default function PostDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: post, isLoading, isError } = useGetPost(id);
  const { data: comments } = useListComments(id);
  
  const toggleLike = useAppToggleLike();
  const createComment = useAppCreateComment();
  const deletePost = useAppDeletePost();

  const [commentText, setCommentText] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("");

  const handleLike = async () => {
    if (!post) return;
    try {
      await toggleLike.mutateAsync(id, { action: "like" });
      // We assume optimistic update or fast refetch handles the UI
    } catch (err) {
      toast({ title: "Failed to like post", variant: "destructive" });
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
      toast({ title: "Comment added" });
    } catch (err) {
      toast({ title: "Failed to post comment", variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this post? This cannot be undone.")) {
      try {
        await deletePost.mutateAsync(id);
        toast({ title: "Post deleted successfully" });
        setLocation("/");
      } catch (err) {
        toast({ title: "Failed to delete post", variant: "destructive" });
      }
    }
  };

  const handleDownload = () => {
    if (!post) return;
    // Direct browser download approach via hidden link
    const a = document.createElement('a');
    a.href = post.fileUrl;
    a.download = post.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast({ title: "Download started" });
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Link copied to clipboard" });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (isError || !post) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h2 className="text-3xl font-bold mb-4">Post not found</h2>
          <p className="text-muted-foreground mb-8">This content may have been deleted or is unavailable.</p>
          <button onClick={() => setLocation("/")} className="px-6 py-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors">
            Return Home
          </button>
        </div>
      </Layout>
    );
  }

  const fileSizeStr = post.fileSize > 1024 * 1024 
    ? `${(post.fileSize / 1024 / 1024).toFixed(2)} MB` 
    : `${(post.fileSize / 1024).toFixed(2)} KB`;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Top Navigation */}
        <button 
          onClick={() => setLocation("/")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors group w-fit"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back to explore</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            <div className="glass-panel p-2 sm:p-4 rounded-3xl">
              <FilePreview 
                url={post.fileUrl} 
                type={post.fileType} 
                name={post.fileName} 
                category={post.category} 
              />
            </div>

            <div className="pt-4">
              <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-4">
                {post.title}
              </h1>
              {post.description && (
                <div className="prose prose-invert max-w-none text-muted-foreground bg-white/5 p-6 rounded-2xl border border-white/5">
                  <p className="whitespace-pre-wrap">{post.description}</p>
                </div>
              )}
            </div>

            {/* Comments Section */}
            <div className="pt-10 border-t border-white/10">
              <h3 className="text-2xl font-display font-bold flex items-center gap-3 mb-8">
                <MessageSquare className="text-primary" />
                Comments <span className="text-muted-foreground text-lg font-normal">({post.commentsCount})</span>
              </h3>

              <form onSubmit={handleCommentSubmit} className="mb-10 space-y-4">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center shrink-0 border border-white/10">
                    <User className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                      rows={3}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                    />
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={commentAuthor}
                        onChange={(e) => setCommentAuthor(e.target.value)}
                        placeholder="Name (optional)"
                        className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-primary w-48"
                      />
                      <button
                        type="submit"
                        disabled={createComment.isPending || !commentText.trim()}
                        className="px-6 py-2 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-glow disabled:opacity-50 disabled:shadow-none"
                      >
                        {createComment.isPending ? "Posting..." : "Post"}
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              <div className="space-y-6">
                {comments?.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8 border border-dashed border-white/10 rounded-xl">
                    No comments yet. Be the first to share your thoughts!
                  </p>
                ) : (
                  comments?.map(comment => (
                    <div key={comment.id} className="flex gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center shrink-0 border border-purple-500/30 text-purple-300 font-bold uppercase text-sm">
                        {(comment.authorName || "A")[0]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2 mb-1">
                          <span className="font-semibold text-foreground">{comment.authorName || "Anonymous"}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-gray-300 whitespace-pre-wrap">{comment.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar / Metadata */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl sticky top-28">
              
              <div className="flex gap-3 mb-8">
                <button
                  onClick={handleLike}
                  className="flex-1 flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/50 hover:bg-pink-500/10 hover:text-pink-400 transition-all group"
                >
                  <Heart className={`w-8 h-8 ${toggleLike.isPending ? 'animate-pulse' : ''} group-active:scale-90 transition-transform`} />
                  <span className="font-bold text-lg">{post.likesCount}</span>
                </button>
                <button
                  onClick={handleDownload}
                  className="flex-1 flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-primary text-primary-foreground border border-transparent hover:brightness-110 shadow-[0_0_20px_rgba(0,240,255,0.2)] hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] transition-all group"
                >
                  <Download className="w-8 h-8 group-hover:-translate-y-1 transition-transform" />
                  <span className="font-bold text-lg">Download</span>
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between py-3 border-b border-white/10">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="w-4 h-4" /> <span>Author</span>
                  </div>
                  <span className="font-medium text-foreground">{post.authorName || "Anonymous"}</span>
                </div>
                
                <div className="flex items-center justify-between py-3 border-b border-white/10">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" /> <span>Uploaded</span>
                  </div>
                  <span className="font-medium text-foreground">{format(new Date(post.createdAt), "MMM d, yyyy")}</span>
                </div>
                
                <div className="flex items-center justify-between py-3 border-b border-white/10">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <HardDrive className="w-4 h-4" /> <span>File Size</span>
                  </div>
                  <span className="font-medium text-foreground">{fileSizeStr}</span>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-white/10">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <File className="w-4 h-4" /> <span>Category</span>
                  </div>
                  <span className="px-2 py-1 rounded-md bg-white/10 text-xs font-semibold uppercase">{post.category}</span>
                </div>
              </div>

              <div className="mt-8 flex gap-2">
                <button 
                  onClick={handleCopyLink}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-sm font-medium"
                >
                  <LinkIcon className="w-4 h-4" /> Copy Link
                </button>
                <button 
                  onClick={handleDelete}
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  title="Delete Post"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}
