import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { 
  Code2, Image as ImageIcon, Video, Music, File, 
  Heart, MessageSquare, Download 
} from "lucide-react";
import type { Post } from "@workspace/api-client-react";

interface PostCardProps {
  post: Post;
}

const CategoryIcons: Record<string, React.ReactNode> = {
  code: <Code2 className="w-4 h-4" />,
  image: <ImageIcon className="w-4 h-4" />,
  video: <Video className="w-4 h-4" />,
  audio: <Music className="w-4 h-4" />,
  other: <File className="w-4 h-4" />
};

const CategoryColors: Record<string, string> = {
  code: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  image: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  video: "text-pink-400 bg-pink-400/10 border-pink-400/20",
  audio: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  other: "text-gray-400 bg-gray-400/10 border-gray-400/20"
};

export function PostCard({ post }: PostCardProps) {
  const icon = CategoryIcons[post.category.toLowerCase()] || CategoryIcons.other;
  const colorClass = CategoryColors[post.category.toLowerCase()] || CategoryColors.other;

  return (
    <Link href={`/posts/${post.id}`}>
      <div className="group block h-full bg-card rounded-2xl border border-white/5 overflow-hidden hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10">
        
        {/* Card Header/Thumbnail Area */}
        <div className="h-40 bg-white/5 relative flex items-center justify-center overflow-hidden">
          {/* Subtle gradient blob behind icon */}
          <div className="absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity duration-500 bg-gradient-to-br from-primary to-accent blur-2xl" />
          
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center backdrop-blur-md border ${colorClass} transition-transform duration-500 group-hover:scale-110`}>
            {icon}
          </div>
          
          <div className="absolute top-3 right-3">
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border backdrop-blur-md ${colorClass} uppercase tracking-wider`}>
              {post.category}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 flex flex-col justify-between h-[calc(100%-10rem)]">
          <div>
            <h3 className="font-display font-semibold text-lg text-foreground line-clamp-1 group-hover:text-primary transition-colors">
              {post.title}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
              {post.description || "No description provided."}
            </p>
          </div>
          
          <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-gray-700 to-gray-600 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                {(post.authorName || "A")[0]}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-foreground truncate max-w-[100px]">
                  {post.authorName || "Anonymous"}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-muted-foreground text-xs font-medium">
              <div className="flex items-center gap-1">
                <Heart className="w-3.5 h-3.5" />
                <span>{post.likesCount}</span>
              </div>
              <div className="flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{post.commentsCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
