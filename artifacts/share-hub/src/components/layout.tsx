import { Link, useLocation } from "wouter";
import { Grid3x3, ArrowUpFromLine } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col text-foreground selection:bg-primary/30 selection:text-white relative overflow-x-hidden" style={{ background: "#08080f" }}>
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 -left-32 w-[600px] h-[600px] rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, rgba(120,60,220,0.6) 0%, transparent 70%)" }} />
        <div className="absolute top-32 right-0 w-[500px] h-[500px] rounded-full opacity-15"
          style={{ background: "radial-gradient(circle, rgba(0,122,255,0.5) 0%, transparent 70%)" }} />
        <div className="absolute bottom-20 left-1/3 w-[400px] h-[400px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, rgba(0,200,140,0.5) 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 right-20 w-[350px] h-[350px] rounded-full opacity-12"
          style={{ background: "radial-gradient(circle, rgba(255,100,60,0.4) 0%, transparent 70%)" }} />
      </div>

      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled
            ? "backdrop-blur-2xl border-b border-white/[0.06]"
            : "border-b border-transparent"
        }`}
        style={scrolled ? { background: "rgba(8,8,15,0.75)" } : undefined}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-lg"
                style={{ background: "linear-gradient(135deg, #007AFF 0%, #5856D6 100%)" }}>
                <Grid3x3 className="w-4.5 h-4.5" />
              </div>
              <span className="font-display font-bold text-[19px] tracking-tight text-white">
                ShareHub
              </span>
            </Link>

            <div className="flex items-center">
              <Link
                href="/posts/new"
                className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-95"
                style={{ background: "linear-gradient(135deg, #007AFF 0%, #5856D6 100%)" }}
              >
                <ArrowUpFromLine className="w-4 h-4" />
                <span>投稿する</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow pt-16 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] py-8 mt-20"
        style={{ background: "rgba(255,255,255,0.02)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-white/40">
            <Grid3x3 className="w-4 h-4" />
            <span className="font-display font-medium text-sm">ShareHub</span>
          </div>
          <p className="text-sm text-white/30">
            &copy; {new Date().getFullYear()} ShareHub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
