import { useState } from "react";
import { useListPosts } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { PostCard } from "@/components/post-card";
import { Search, Compass, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const CATEGORIES = [
  { id: "all", label: "All Content" },
  { id: "code", label: "Code Snippets" },
  { id: "image", label: "Images & Art" },
  { id: "video", label: "Videos" },
  { id: "audio", label: "Audio & Music" },
  { id: "other", label: "Other Assets" },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const { data, isLoading, isError } = useListPosts({
    category: activeCategory === "all" ? undefined : activeCategory,
    search: searchQuery || undefined,
    limit: 50,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Hero abstract tech background" 
            className="w-full h-full object-cover opacity-40 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/80 to-background" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20 mb-6">
              <Compass className="w-4 h-4" />
              Discover the unexpected
            </span>
            <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight mb-6">
              Share Anything.<br />
              <span className="text-gradient">No Strings Attached.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              The ultimate developer and creator hub. Upload code, audio, video, or assets. 
              Zero login required. Just pure sharing.
            </p>

            <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              </div>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search posts, files, authors..."
                className="block w-full pl-12 pr-32 py-4 bg-white/5 border border-white/10 rounded-2xl text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all backdrop-blur-md shadow-2xl"
              />
              <button
                type="submit"
                className="absolute inset-y-2 right-2 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition-colors shadow-[0_0_15px_rgba(0,240,255,0.2)]"
              >
                Search
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Content Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                activeCategory === cat.id
                  ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.2)] scale-105"
                  : "bg-white/5 text-muted-foreground border border-white/5 hover:bg-white/10 hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Loading / Error States */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
            <p className="text-lg">Discovering content...</p>
          </div>
        )}

        {isError && (
          <div className="text-center py-20 bg-destructive/10 rounded-2xl border border-destructive/20 text-destructive">
            <p className="text-lg font-medium">Failed to load posts.</p>
            <p className="text-sm mt-2 opacity-80">Check your connection or try again later.</p>
          </div>
        )}

        {/* Results Grid */}
        {!isLoading && !isError && data && (
          <>
            {data.posts.length === 0 ? (
              <div className="text-center py-32 bg-white/5 rounded-3xl border border-white/5 border-dashed">
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-display font-medium text-foreground">No content found</h3>
                <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                  We couldn't find any posts matching your criteria. Be the first to share something in this category!
                </p>
              </div>
            ) : (
              <motion.div 
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.1 }
                  }
                }}
              >
                {data.posts.map((post) => (
                  <motion.div
                    key={post.id}
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0 }
                    }}
                  >
                    <PostCard post={post} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </>
        )}
      </section>
    </Layout>
  );
}
