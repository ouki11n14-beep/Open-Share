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
    toast({ title: "Link copied" });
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
          <h2 className="text-2xl font-bold mb-3">Item Not Found</h2>
          <p className="text-muted-foreground mb-6">The item you are looking for is not available in the ShareHub Store.</p>
          <button onClick={() => setLocation("/")} className="px-6 py-2.5 bg-muted rounded-full text-sm font-semibold hover:bg-muted/80 transition-colors">
            Back to Explore
          </button>
        </div>
      </Layout>
    );
  }

  const fileSizeStr = post.fileSize > 1024 * 1024 
    ? `${(post.fileSize / 1024 / 1024).toFixed(1)} MB` 
    : `${(post.fileSize / 1024).toFixed(1)} KB`;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <button 
          onClick={() => setLocation("/")}
          className="flex items-center gap-1.5 text-primary hover:opacity-80 mb-6 transition-colors group w-fit text-sm font-medium"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Explore</span>
        </button>

        {/* Header App Style */}
        <div className="flex flex-col sm:flex-row gap-6 mb-10 pb-10 border-b border-border">
          <div className="w-32 h-32 shrink-0 bg-muted rounded-2xl border border-border shadow-sm flex items-center justify-center overflow-hidden">
            {post.category === "image" ? (
               <img src={post.fileUrl} alt="Thumbnail" className="w-full h-full object-cover" />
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
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1 leading-tight">
                {post.title}
              </h1>
              <p className="text-muted-foreground text-sm font-medium mb-3">
                {post.authorName || "Anonymous Developer"}
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleDownload}
                className="px-8 py-2 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors shadow-sm"
              >
                GET
              </button>
              <button
                onClick={handleLike}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors"
                title="Like"
              >
                <Heart className={`w-4 h-4 ${toggleLike.isPending ? 'animate-pulse' : ''}`} />
              </button>
              <button
                onClick={handleCopyLink}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors"
                title="Share"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleDelete}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-destructive hover:bg-destructive/10 transition-colors ml-auto sm:ml-0"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="space-y-10">
          {/* Preview */}
          <div className="bg-muted/30 rounded-3xl p-4 sm:p-6 border border-border shadow-sm">
            <FilePreview 
              url={post.fileUrl} 
              type={post.fileType} 
              name={post.fileName} 
              category={post.category} 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Description & Reviews */}
            <div className="md:col-span-2 space-y-10">
              {post.description && (
                <section>
                  <h2 className="text-xl font-bold mb-4">Description</h2>
                  <div className="prose prose-sm max-w-none text-foreground/80">
                    <p className="whitespace-pre-wrap leading-relaxed">{post.description}</p>
                  </div>
                </section>
              )}

              {/* Comments Section */}
              <section className="pt-8 border-t border-border">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">Ratings & Reviews</h2>
                  <div className="text-muted-foreground text-sm font-medium">{post.commentsCount} Reviews</div>
                </div>

                <form onSubmit={handleCommentSubmit} className="mb-8 space-y-4 bg-muted/50 p-5 rounded-2xl">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a review..."
                    rows={3}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none outline-none"
                  />
                  <div className="flex items-center justify-between gap-4">
                    <input
                      type="text"
                      value={commentAuthor}
                      onChange={(e) => setCommentAuthor(e.target.value)}
                      placeholder="Nickname (optional)"
                      className="bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary outline-none flex-1 max-w-[200px]"
                    />
                    <button
                      type="submit"
                      disabled={createComment.isPending || !commentText.trim()}
                      className="px-6 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-full hover:bg-primary/90 transition-all disabled:opacity-50"
                    >
                      {createComment.isPending ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                </form>

                <div className="space-y-4">
                  {comments?.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      This app hasn't received enough ratings to display a summary.
                    </p>
                  ) : (
                    comments?.map(comment => (
                      <div key={comment.id} className="p-4 rounded-xl bg-muted/30 border border-border/50">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-sm text-foreground">{comment.authorName || "User"}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/80 whitespace-pre-wrap">{comment.content}</p>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            {/* Information Sidebar */}
            <div className="md:col-span-1">
              <section>
                <h2 className="text-xl font-bold mb-4">Information</h2>
                <div className="space-y-4 text-sm bg-muted/20 p-5 rounded-2xl border border-border/50">
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">Provider</span>
                    <span className="font-medium text-foreground">{post.authorName || "Anonymous"}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">Size</span>
                    <span className="font-medium text-foreground">{fileSizeStr}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">Category</span>
                    <span className="font-medium text-foreground capitalize">{post.category}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">Uploaded</span>
                    <span className="font-medium text-foreground">{format(new Date(post.createdAt), "MMM d, yyyy")}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border/50">
                    <span className="text-muted-foreground">Likes</span>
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
