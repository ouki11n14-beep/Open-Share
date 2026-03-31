import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";

import { UserProvider } from "@/context/UserContext";
import { UsernameModal } from "@/components/UsernameModal";

import Home from "./pages/home";
import Upload from "./pages/upload";
import PostDetail from "./pages/post-detail";
import AdminPage from "./pages/admin";
import NotFound from "./pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function CtrlQHandler() {
  const [, setLocation] = useLocation();
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "q") {
        e.preventDefault();
        setLocation("/admin");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setLocation]);
  return null;
}

function Router() {
  return (
    <>
      <CtrlQHandler />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/posts/new" component={Upload} />
        <Route path="/posts/:id" component={PostDetail} />
        <Route path="/admin" component={AdminPage} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function AppInner() {
  const [location] = useLocation();
  const isAdmin = location === "/admin";
  return (
    <>
      {!isAdmin && <UsernameModal />}
      <Router />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppInner />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </UserProvider>
    </QueryClientProvider>
  );
}

export default App;
