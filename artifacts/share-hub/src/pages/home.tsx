import { useState } from "react";
import { useListPosts } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { PostCard } from "@/components/post-card";
import { Search, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "code", label: "Code" },
  { id: "image", label: "Images" },
  { id: "video", label: "Videos" },
  { id: "audio", label: "Audio" },
];

function CategorySection({ category, title, onSeeAll }: { category: string, title: string, onSeeAll: () => void }) {
  const { data, isLoading } = useListPosts({ category, limit: 6 });

  if (isLoading) {
    return (
      <div className="py-8 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data || data.posts.length === 0) return null;

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <button onClick={onSeeAll} className="text-primary font-medium hover:underline text-sm">
          See All
        </button>
      </div>
      <div className="flex overflow-x-auto pb-4 gap-6 snap-x hide-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {data.posts.map(post => (
          <div key={post.id} className="snap-start shrink-0 w-[280px] sm:w-[320px]">
            <PostCard post={post} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  const isFiltering = activeCategory !== "all" || searchQuery.length > 0;

  const { data: filteredData, isLoading: isFilteredLoading } = useListPosts({
    category: activeCategory === "all" ? undefined : activeCategory,
    search: searchQuery || undefined,
    limit: 50,
  }, { query: { enabled: isFiltering } });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-32">
        {/* Top Search & Filter */}
        <div className="mb-10 space-y-6">
          <h1 className="text-4xl font-bold tracking-tight text-center sm:text-left mb-6">Discover</h1>
          <form onSubmit={handleSearch} className="relative max-w-2xl">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-muted-foreground" />
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (e.target.value === "") setSearchQuery("");
              }}
              placeholder="Games, Apps, Stories, and More"
              className="block w-full pl-12 pr-4 py-3.5 bg-muted border-transparent rounded-2xl text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
            />
          </form>

          <div className="flex overflow-x-auto gap-2 pb-2 hide-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat.id
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        {!isFiltering ? (
          <div>
            <CategorySection category="audio" title="Audio & Music" onSeeAll={() => setActiveCategory("audio")} />
            <CategorySection category="code" title="Code Snippets" onSeeAll={() => setActiveCategory("code")} />
            <CategorySection category="image" title="Images & Art" onSeeAll={() => setActiveCategory("image")} />
            <CategorySection category="video" title="Videos" onSeeAll={() => setActiveCategory("video")} />
          </div>
        ) : (
          <div>
            {isFilteredLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
              </div>
            ) : filteredData?.posts.length === 0 ? (
              <div className="text-center py-32 bg-muted/30 rounded-3xl border border-dashed border-border">
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-medium text-foreground">No results found</h3>
                <p className="text-muted-foreground mt-2">Try adjusting your search or category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredData?.posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </Layout>
  );
}
