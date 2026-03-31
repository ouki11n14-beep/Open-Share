import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useUser } from "@/context/UserContext";
import { Layout } from "@/components/layout";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Loader2, Trash2, CheckCircle, XCircle, User, FileText, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const ADMIN_PWD = "kanrisya1114";

interface AdminPost {
  id: number;
  title: string;
  category: string;
  authorName: string | null;
  authorId: number | null;
  likesCount: number;
  commentsCount: number;
  fileSize: number;
  createdAt: string;
  verifiedAt: string | null;
  verificationReason: string | null;
}
interface AdminUser {
  id: number;
  username: string;
  createdAt: string;
  verifiedAt: string | null;
  verificationReason: string | null;
}

function adminHeaders() {
  return { "x-admin-token": ADMIN_PWD, "Content-Type": "application/json" };
}

export default function AdminPage() {
  const { isAdmin, setIsAdmin } = useUser();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [tab, setTab] = useState<"posts" | "users">("posts");
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [verifyReasonPostId, setVerifyReasonPostId] = useState<number | null>(null);
  const [verifyReasonUserId, setVerifyReasonUserId] = useState<number | null>(null);
  const [reasonInput, setReasonInput] = useState("");

  const fetchData = async () => {
    setLoadingData(true);
    try {
      const [postsRes, usersRes] = await Promise.all([
        fetch(`${BASE}/api/admin/posts`, { headers: adminHeaders() }),
        fetch(`${BASE}/api/admin/users`, { headers: adminHeaders() }),
      ]);
      if (postsRes.ok) setPosts(await postsRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAdmin) fetchData();
  }, [isAdmin]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    try {
      const res = await fetch(`${BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setIsAdmin(true);
        fetchData();
      } else {
        const d = await res.json();
        setLoginError(d.error || "エラー");
      }
    } catch {
      setLoginError("通信エラー");
    } finally {
      setLoginLoading(false);
    }
  };

  const deletePost = async (id: number) => {
    if (!confirm("この投稿を削除しますか？")) return;
    const res = await fetch(`${BASE}/api/admin/posts/${id}`, {
      method: "DELETE",
      headers: adminHeaders(),
    });
    if (res.ok) {
      setPosts(p => p.filter(x => x.id !== id));
      toast({ title: "投稿を削除しました" });
    }
  };

  const verifyPost = async (id: number, reason: string) => {
    const res = await fetch(`${BASE}/api/admin/posts/${id}/verify`, {
      method: "POST",
      headers: adminHeaders(),
      body: JSON.stringify({ reason }),
    });
    if (res.ok) {
      const updated = await res.json();
      setPosts(p => p.map(x => x.id === id ? { ...x, verifiedAt: updated.verifiedAt, verificationReason: updated.verificationReason } : x));
      toast({ title: updated.verifiedAt ? "認証マークを付与しました" : "認証を解除しました" });
    }
    setVerifyReasonPostId(null);
    setReasonInput("");
  };

  const verifyUser = async (id: number, reason: string) => {
    const res = await fetch(`${BASE}/api/admin/users/${id}/verify`, {
      method: "POST",
      headers: adminHeaders(),
      body: JSON.stringify({ reason }),
    });
    if (res.ok) {
      const updated = await res.json();
      setUsers(u => u.map(x => x.id === id ? { ...x, verifiedAt: updated.verifiedAt, verificationReason: updated.verificationReason } : x));
      toast({ title: updated.verifiedAt ? "認証マークを付与しました" : "認証を解除しました" });
    }
    setVerifyReasonUserId(null);
    setReasonInput("");
  };

  if (!isAdmin) {
    return (
      <Layout>
        <div className="max-w-md mx-auto px-4 py-20">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-8 h-8 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold">管理者ログイン</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-4 bg-card border border-border rounded-2xl p-6">
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setLoginError(""); }}
              placeholder="パスワード"
              autoFocus
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
            {loginError && <p className="text-sm text-destructive font-medium">{loginError}</p>}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-all"
            >
              {loginLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "ログイン"}
            </button>
          </form>
        </div>
      </Layout>
    );
  }

  const CATEGORY_LABELS: Record<string, string> = { code: "コード", image: "画像", video: "動画", audio: "音楽" };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold">管理者パネル</h1>
          </div>
          <button
            onClick={() => { setIsAdmin(false); setLocation("/"); }}
            className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground border border-border rounded-xl transition-colors"
          >
            ログアウト
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab("posts")}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${tab === "posts" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
          >
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              投稿一覧 ({posts.length})
            </div>
          </button>
          <button
            onClick={() => setTab("users")}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${tab === "users" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
          >
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              アカウント一覧 ({users.length})
            </div>
          </button>
        </div>

        {loadingData ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : tab === "posts" ? (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-semibold">タイトル</th>
                  <th className="text-left px-4 py-3 font-semibold">カテゴリ</th>
                  <th className="text-left px-4 py-3 font-semibold">投稿者</th>
                  <th className="text-left px-4 py-3 font-semibold">いいね</th>
                  <th className="text-left px-4 py-3 font-semibold">認証</th>
                  <th className="text-left px-4 py-3 font-semibold">操作</th>
                </tr>
              </thead>
              <tbody>
                {posts.map(post => (
                  <tr key={post.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <a href={`/posts/${post.id}`} className="font-medium text-primary hover:underline line-clamp-1">{post.title}</a>
                      <div className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: ja })}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{CATEGORY_LABELS[post.category] ?? post.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">{post.authorName || "匿名"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{post.likesCount}</td>
                    <td className="px-4 py-3">
                      {post.verifiedAt ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                          <CheckCircle className="w-3.5 h-3.5" /> 認証済
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">未認証</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {verifyReasonPostId === post.id ? (
                          <div className="flex items-center gap-2">
                            {!post.verifiedAt && (
                              <input
                                type="text"
                                value={reasonInput}
                                onChange={e => setReasonInput(e.target.value)}
                                placeholder="認証理由（任意）"
                                className="text-xs border border-border rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-primary w-40"
                              />
                            )}
                            <button
                              onClick={() => verifyPost(post.id, reasonInput)}
                              className="text-xs px-3 py-1 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600"
                            >
                              {post.verifiedAt ? "解除" : "付与"}
                            </button>
                            <button onClick={() => { setVerifyReasonPostId(null); setReasonInput(""); }} className="text-xs text-muted-foreground hover:text-foreground">
                              キャンセル
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setVerifyReasonPostId(post.id); setReasonInput(""); }}
                            className={`text-xs px-3 py-1 rounded-lg font-medium transition-colors ${post.verifiedAt ? "bg-muted text-muted-foreground hover:bg-muted/80" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"}`}
                          >
                            <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                            {post.verifiedAt ? "認証解除" : "認証"}
                          </button>
                        )}
                        <button
                          onClick={() => deletePost(post.id)}
                          className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {posts.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">投稿がありません</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-semibold">ユーザー名</th>
                  <th className="text-left px-4 py-3 font-semibold">登録日</th>
                  <th className="text-left px-4 py-3 font-semibold">認証</th>
                  <th className="text-left px-4 py-3 font-semibold">操作</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-medium">{user.username}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDistanceToNow(new Date(user.createdAt), { addSuffix: true, locale: ja })}</td>
                    <td className="px-4 py-3">
                      {user.verifiedAt ? (
                        <div>
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                            <CheckCircle className="w-3.5 h-3.5" /> 認証済
                          </span>
                          {user.verificationReason && (
                            <div className="text-xs text-muted-foreground mt-0.5">{user.verificationReason}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">未認証</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {verifyReasonUserId === user.id ? (
                        <div className="flex items-center gap-2">
                          {!user.verifiedAt && (
                            <input
                              type="text"
                              value={reasonInput}
                              onChange={e => setReasonInput(e.target.value)}
                              placeholder="認証理由（任意）"
                              className="text-xs border border-border rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-primary w-48"
                            />
                          )}
                          <button
                            onClick={() => verifyUser(user.id, reasonInput)}
                            className="text-xs px-3 py-1 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600"
                          >
                            {user.verifiedAt ? "解除" : "付与"}
                          </button>
                          <button onClick={() => { setVerifyReasonUserId(null); setReasonInput(""); }} className="text-xs text-muted-foreground hover:text-foreground">
                            キャンセル
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setVerifyReasonUserId(user.id); setReasonInput(""); }}
                          className={`text-xs px-3 py-1 rounded-lg font-medium transition-colors ${user.verifiedAt ? "bg-muted text-muted-foreground hover:bg-muted/80" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"}`}
                        >
                          <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                          {user.verifiedAt ? "認証解除" : "認証付与"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">ユーザーがいません</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
