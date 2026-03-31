import { useState } from "react";
import { useListPosts } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { PostCard } from "@/components/post-card";
import { Search, Loader2, LayoutGrid, List } from "lucide-react";

const CATEGORIES = [
  { id: "all", label: "すべて" },
  { id: "code", label: "コード" },
  { id: "image", label: "画像" },
  { id: "video", label: "動画" },
  { id: "audio", label: "音楽" },
];

const SECTION_LABELS: Record<string, string> = {
  audio: "🎵 音楽",
  code: "💻 コード",
  image: "🖼️ 画像",
  video: "🎬 動画",
};

type ViewMode = "card" | "list";

function CategorySection({ category, title, onSeeAll, viewMode }: {
  category: string;
  title: string;
  onSeeAll: () => void;
  viewMode: ViewMode;
}) {
  const { data, isLoading } = useListPosts({ category, limit: 8 });

  if (isLoading) {
    return (
      <div className="py-6 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!data || data.posts.length === 0) return null;

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[17px] font-bold text-white tracking-tight">{title}</h2>
        <button
          onClick={onSeeAll}
          className="text-primary font-medium hover:opacity-80 text-[13px] transition-opacity"
        >
          すべて見る →
        </button>
      </div>
      <div className="flex overflow-x-auto pb-3 gap-3 snap-x hide-scrollbar">
        {data.posts.map(post => (
          <div key={post.id} className="snap-start shrink-0 w-[220px]">
            <PostCard post={post} viewMode="card" />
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
  const [viewMode, setViewMode] = useState<ViewMode>("card");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  const isFiltering = activeCategory !== "all" || searchQuery.length > 0;

  const { data: filteredData, isLoading: isFilteredLoading } = useListPosts({
    category: activeCategory === "all" ? undefined : activeCategory,
    search: searchQuery || undefined,
    limit: 60,
  }, { query: { enabled: isFiltering } });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-32">

        <div className="mb-8 space-y-5">
          <div className="text-center pt-2 pb-1">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-1">
              ShareHub
            </h1>
            <p className="text-white/40 text-[14px]">コード・音楽・動画・画像をシェアしよう</p>
          </div>

          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-white/40" />
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (e.target.value === "") setSearchQuery("");
              }}
              placeholder="コード、音楽、動画、画像などを検索"
              className="block w-full pl-11 pr-4 py-3 rounded-2xl text-white text-[14px] placeholder:text-white/30 outline-none transition-all"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.09)",
              }}
              onFocus={e => {
                (e.target as HTMLInputElement).style.borderColor = "rgba(0,122,255,0.5)";
                (e.target as HTMLInputElement).style.background = "rgba(255,255,255,0.08)";
              }}
              onBlur={e => {
                (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.09)";
                (e.target as HTMLInputElement).style.background = "rgba(255,255,255,0.06)";
              }}
            />
          </form>

          <div className="flex items-center justify-between gap-4">
            <div className="flex overflow-x-auto gap-1.5 pb-1 hide-scrollbar">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className="px-4 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-all duration-200 active:scale-95"
                  style={activeCategory === cat.id
                    ? { background: "linear-gradient(135deg,#007AFF,#5856D6)", color: "#fff" }
                    : { background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.55)", border: "1px solid rgba(255,255,255,0.06)" }
                  }
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {isFiltering && (
              <div className="flex shrink-0 items-center rounded-xl overflow-hidden"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <button
                  onClick={() => setViewMode("card")}
                  className="w-9 h-9 flex items-center justify-center transition-colors"
                  style={viewMode === "card" ? { background: "rgba(0,122,255,0.3)", color: "#007AFF" } : { color: "rgba(255,255,255,0.4)" }}
                  title="カード表示"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className="w-9 h-9 flex items-center justify-center transition-colors"
                  style={viewMode === "list" ? { background: "rgba(0,122,255,0.3)", color: "#007AFF" } : { color: "rgba(255,255,255,0.4)" }}
                  title="リスト表示"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {!isFiltering ? (
          <div>
            <CategorySection category="audio" title={SECTION_LABELS.audio} onSeeAll={() => setActiveCategory("audio")} viewMode="card" />
            <CategorySection category="code" title={SECTION_LABELS.code} onSeeAll={() => setActiveCategory("code")} viewMode="card" />
            <CategorySection category="image" title={SECTION_LABELS.image} onSeeAll={() => setActiveCategory("image")} viewMode="card" />
            <CategorySection category="video" title={SECTION_LABELS.video} onSeeAll={() => setActiveCategory("video")} viewMode="card" />
            <EmptyHomeMessage />
          </div>
        ) : (
          <div>
            {isFilteredLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : filteredData?.posts.length === 0 ? (
              <div className="text-center py-28 rounded-3xl"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px dashed rgba(255,255,255,0.1)" }}>
                <Search className="w-10 h-10 text-white/20 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white/70">結果が見つかりません</h3>
                <p className="text-white/35 mt-1 text-[13px]">検索条件またはカテゴリを変更してみてください</p>
              </div>
            ) : viewMode === "card" ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {filteredData?.posts.map((post) => (
                  <PostCard key={post.id} post={post} viewMode="card" />
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredData?.posts.map((post) => (
                  <PostCard key={post.id} post={post} viewMode="list" />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

function EmptyHomeMessage() {
  const { data: allData } = useListPosts({ limit: 1 });
  if (!allData || allData.total > 0) return null;

  return (
    <div className="text-center py-28 rounded-3xl"
      style={{ background: "rgba(255,255,255,0.03)", border: "1px dashed rgba(255,255,255,0.1)" }}>
      <div className="text-5xl mb-4">📤</div>
      <h3 className="text-lg font-semibold text-white/70">まだ投稿がありません</h3>
      <p className="text-white/35 mt-1 text-[13px]">最初の投稿をしてみましょう！</p>
    </div>
  );
}
