import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@/context/UserContext";
import { Loader2, Sparkles } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export function UsernameModal() {
  const { user, setUser } = useUser();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BASE}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "エラーが発生しました");
        return;
      }
      setUser({
        id: data.id,
        username: data.username,
        verifiedAt: data.verifiedAt,
        verificationReason: data.verificationReason,
      });
    } catch {
      setError("通信エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)" }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
          className="w-full max-w-sm rounded-3xl p-7"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            backdropFilter: "blur(40px)",
            boxShadow: "0 40px 100px rgba(0,0,0,0.6)",
          }}
        >
          <div className="text-center mb-7">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "linear-gradient(135deg, #007AFF 0%, #5856D6 100%)" }}>
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-[22px] font-bold text-white tracking-tight">ShareHubへようこそ</h2>
            <p className="text-white/45 mt-2 text-[13px] leading-relaxed">
              ユーザー名を決めてください。<br />登録なしで今すぐ始められます。
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <input
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
                placeholder="ユーザー名（例：たろう）"
                maxLength={30}
                autoFocus
                className="w-full rounded-2xl px-5 py-3 text-[15px] text-white placeholder:text-white/25 text-center outline-none transition-all"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
                onFocus={e => (e.target as HTMLInputElement).style.borderColor = "rgba(0,122,255,0.6)"}
                onBlur={e => (e.target as HTMLInputElement).style.borderColor = "rgba(255,255,255,0.12)"}
              />
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[12px] text-red-400 mt-2 text-center font-medium"
                >
                  {error}
                </motion.p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="w-full py-3 rounded-2xl font-bold text-white text-[15px] transition-all hover:opacity-90 disabled:opacity-40 active:scale-98"
              style={{ background: "linear-gradient(135deg, #007AFF 0%, #5856D6 100%)" }}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>確認中...</span>
                </div>
              ) : (
                "始める"
              )}
            </button>
          </form>

          <p className="text-[11px] text-white/25 text-center mt-4">
            ユーザー名は他の人と重複できません
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
