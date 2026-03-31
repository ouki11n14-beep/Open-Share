import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

interface UserInfo {
  id: number;
  username: string;
  verifiedAt?: Date | null;
  verificationReason?: string | null;
}

interface UserContextValue {
  user: UserInfo | null;
  setUser: (u: UserInfo | null) => void;
  isAdmin: boolean;
  setIsAdmin: (v: boolean) => void;
}

const UserContext = createContext<UserContextValue>({
  user: null,
  setUser: () => {},
  isAdmin: false,
  setIsAdmin: () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserInfo | null>(() => {
    try {
      const stored = localStorage.getItem("sharehub_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [isAdmin, setIsAdminState] = useState<boolean>(() => {
    return sessionStorage.getItem("sharehub_admin") === "true";
  });

  const setUser = (u: UserInfo | null) => {
    setUserState(u);
    if (u) localStorage.setItem("sharehub_user", JSON.stringify(u));
    else localStorage.removeItem("sharehub_user");
  };

  const setIsAdmin = (v: boolean) => {
    setIsAdminState(v);
    if (v) sessionStorage.setItem("sharehub_admin", "true");
    else sessionStorage.removeItem("sharehub_admin");
  };

  return (
    <UserContext.Provider value={{ user, setUser, isAdmin, setIsAdmin }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
