import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@/context/UserContext";
import { Loader2, User } from "lucide-react";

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
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="bg-background rounded-3xl shadow-2xl p-8 w-full max-w-md border border-border"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-primary-foreground" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">ShareHubへようこそ</h2>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              ユーザー名を決めてください。<br />登録なしで今すぐ始められます。
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
                placeholder="ユーザー名（例：たろう）"
                maxLength={30}
                autoFocus
                className="w-full bg-muted border border-border rounded-2xl px-5 py-3.5 text-base text-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none text-center"
              />
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-destructive mt-2 text-center font-medium"
                >
                  {error}
                </motion.p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="w-full py-3.5 bg-primary text-primary-foreground font-bold rounded-2xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-base"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>確認中...</span>
                </div>
              ) : (
                "始める"
              )}
            </button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-4">
            ユーザー名は他の人と重複できません
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
