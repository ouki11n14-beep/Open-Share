import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useUser } from "@/context/UserContext";
import { Layout } from "@/components/layout";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Loader2, Trash2, CheckCircle, User, FileText, ShieldCheck } from "lucide-react";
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

const glassCard = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  backdropFilter: "blur(20px)",
};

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

  const [verifyMarkPostId, setVerifyMarkPostId] = useState<number | null>(null);
  const [verifyReasonUserId, setVerifyReasonUserId] = useState<number | null>(null);
  const [markInput, setMarkInput] = useState("");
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

  const verifyPost = async (id: number, markName: string) => {
    const res = await fetch(`${BASE}/api/admin/posts/${id}/verify`, {
      method: "POST",
      headers: adminHeaders(),
      body: JSON.stringify({ reason: markName }),
    });
    if (res.ok) {
      const updated = await res.json();
      setPosts(p => p.map(x => x.id === id ? { ...x, verifiedAt: updated.verifiedAt, verificationReason: updated.verificationReason } : x));
      toast({ title: updated.verifiedAt ? "マークを付与しました" : "認証を解除しました" });
    }
    setVerifyMarkPostId(null);
    setMarkInput("");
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
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "linear-gradient(135deg, rgba(88,86,214,0.3), rgba(0,122,255,0.2))", border: "1px solid rgba(255,255,255,0.1)" }}>
              <ShieldCheck className="w-8 h-8 text-white/60" />
            </div>
            <h1 className="text-2xl font-bold text-white">管理者ログイン</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-4 rounded-3xl p-6" style={glassCard}>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setLoginError(""); }}
              placeholder="パスワード"
              autoFocus
              className="w-full rounded-xl px-4 py-3 text-[14px] text-white placeholder:text-white/25 outline-none transition-all"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)" }}
              onFocus={e => (e.target as HTMLInputElement).style.borderColor = "rgba(0,122,255,0.5)"}
              onBlur={e => (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.09)"}
            />
            {loginError && <p className="text-sm text-red-400 font-medium">{loginError}</p>}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl font-bold text-white transition-all hover:opacity-90 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #007AFF, #5856D6)" }}
            >
              {loginLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "ログイン"}
            </button>
          </form>
        </div>
      </Layout>
    );
  }

  const CATEGORY_LABELS: Record<string, string> = { code: "コード", image: "画像", video: "動画", audio: "音楽" };

  const inputStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "white",
    outline: "none",
    padding: "4px 8px",
    borderRadius: "8px",
    fontSize: "12px",
    width: "160px",
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-white">管理者パネル</h1>
          </div>
          <button
            onClick={() => { setIsAdmin(false); setLocation("/"); }}
            className="px-4 py-2 text-[13px] text-white/40 hover:text-white/70 rounded-xl transition-colors"
            style={{ border: "1px solid rgba(255,255,255,0.1)" }}
          >
            ログアウト
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          {[
            { key: "posts" as const, icon: <FileText className="w-4 h-4" />, label: `投稿一覧 (${posts.length})` },
            { key: "users" as const, icon: <User className="w-4 h-4" />, label: `アカウント一覧 (${users.length})` },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-semibold transition-all"
              style={tab === t.key
                ? { background: "linear-gradient(135deg,#007AFF,#5856D6)", color: "white" }
                : { background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.08)" }
              }
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {loadingData ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : tab === "posts" ? (
          <div className="rounded-2xl overflow-hidden" style={glassCard}>
            <table className="w-full text-[13px]">
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)" }}>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">タイトル</th>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">カテゴリ</th>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">投稿者</th>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">いいね</th>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">マーク</th>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">操作</th>
                </tr>
              </thead>
              <tbody>
                {posts.map(post => (
                  <tr key={post.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                    className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <a href={`/posts/${post.id}`} className="font-medium text-primary hover:underline line-clamp-1">{post.title}</a>
                      <div className="text-[11px] text-white/30">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: ja })}</div>
                    </td>
                    <td className="px-4 py-3 text-white/40">{CATEGORY_LABELS[post.category] ?? post.category}</td>
                    <td className="px-4 py-3 text-white/40">{post.authorName || "匿名"}</td>
                    <td className="px-4 py-3 text-white/40">{post.likesCount}</td>
                    <td className="px-4 py-3">
                      {post.verifiedAt ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                          style={{ background: "linear-gradient(135deg,#30D158,#00C896)" }}>
                          <CheckCircle className="w-3 h-3" />
                          {post.verificationReason || "認証済"}
                        </span>
                      ) : (
                        <span className="text-[11px] text-white/25">なし</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {verifyMarkPostId === post.id ? (
                          <div className="flex items-center gap-2 flex-wrap">
                            {!post.verifiedAt && (
                              <input
                                type="text"
                                value={markInput}
                                onChange={e => setMarkInput(e.target.value)}
                                placeholder="マーク名（例: おすすめ）"
                                style={inputStyle}
                                autoFocus
                              />
                            )}
                            <button
                              onClick={() => verifyPost(post.id, markInput)}
                              className="text-[11px] px-3 py-1 rounded-lg font-semibold text-white transition-all hover:opacity-90"
                              style={{ background: post.verifiedAt ? "rgba(255,59,48,0.3)" : "linear-gradient(135deg,#30D158,#00C896)" }}
                            >
                              {post.verifiedAt ? "解除" : "付与"}
                            </button>
                            <button
                              onClick={() => { setVerifyMarkPostId(null); setMarkInput(""); }}
                              className="text-[11px] text-white/30 hover:text-white/60"
                            >
                              キャンセル
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setVerifyMarkPostId(post.id); setMarkInput(post.verificationReason || ""); }}
                            className="text-[11px] px-3 py-1 rounded-lg font-medium transition-all"
                            style={post.verifiedAt
                              ? { background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.08)" }
                              : { background: "rgba(48,209,88,0.1)", color: "#30D158", border: "1px solid rgba(48,209,88,0.2)" }
                            }
                          >
                            <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                            {post.verifiedAt ? "変更/解除" : "マーク付与"}
                          </button>
                        )}
                        <button
                          onClick={() => deletePost(post.id)}
                          className="p-1.5 rounded-lg transition-colors"
                          style={{ color: "rgba(255,59,48,0.7)" }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {posts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-white/25">投稿がありません</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden" style={glassCard}>
            <table className="w-full text-[13px]">
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)" }}>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">ユーザー名</th>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">登録日</th>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">認証</th>
                  <th className="text-left px-4 py-3 font-semibold text-white/60">操作</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                    className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 font-medium text-white/80">{user.username}</td>
                    <td className="px-4 py-3 text-white/35">{formatDistanceToNow(new Date(user.createdAt), { addSuffix: true, locale: ja })}</td>
                    <td className="px-4 py-3">
                      {user.verifiedAt ? (
                        <div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                            style={{ background: "linear-gradient(135deg,#30D158,#00C896)" }}>
                            <CheckCircle className="w-3 h-3" /> 認証済
                          </span>
                          {user.verificationReason && (
                            <div className="text-[11px] text-white/30 mt-0.5">{user.verificationReason}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-white/25">未認証</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {verifyReasonUserId === user.id ? (
                        <div className="flex items-center gap-2 flex-wrap">
                          {!user.verifiedAt && (
                            <input
                              type="text"
                              value={reasonInput}
                              onChange={e => setReasonInput(e.target.value)}
                              placeholder="認証理由（任意）"
                              style={{ ...inputStyle, width: "180px" }}
                              autoFocus
                            />
                          )}
                          <button
                            onClick={() => verifyUser(user.id, reasonInput)}
                            className="text-[11px] px-3 py-1 rounded-lg font-semibold text-white transition-all hover:opacity-90"
                            style={{ background: user.verifiedAt ? "rgba(255,59,48,0.3)" : "linear-gradient(135deg,#30D158,#00C896)" }}
                          >
                            {user.verifiedAt ? "解除" : "付与"}
                          </button>
                          <button
                            onClick={() => { setVerifyReasonUserId(null); setReasonInput(""); }}
                            className="text-[11px] text-white/30 hover:text-white/60"
                          >
                            キャンセル
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setVerifyReasonUserId(user.id); setReasonInput(""); }}
                          className="text-[11px] px-3 py-1 rounded-lg font-medium transition-all"
                          style={user.verifiedAt
                            ? { background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.08)" }
                            : { background: "rgba(48,209,88,0.1)", color: "#30D158", border: "1px solid rgba(48,209,88,0.2)" }
                          }
                        >
                          <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                          {user.verifiedAt ? "認証解除" : "認証付与"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center text-white/25">ユーザーがいません</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
