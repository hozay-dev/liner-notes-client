"use client";
import { createContext, useContext, useEffect, useState } from "react";
import * as usersClient from "../services/users";
import type { User } from "../types";

type SessionValue = {
  currentUser: User | null;
  loading: boolean;
  setCurrentUser: (user: User | null) => void;
  signout: () => Promise<void>;
};

const SessionContext = createContext<SessionValue>({
  currentUser: null,
  loading: true,
  setCurrentUser: () => {},
  signout: async () => {},
});

// asks the server who is logged in once when the site loads
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    usersClient
      .profile()
      .then((user) => setCurrentUser(user))
      .catch(() => setCurrentUser(null))
      .finally(() => setLoading(false));
  }, []);
  const signout = async () => {
    await usersClient.signout();
    setCurrentUser(null);
  };
  return (
    <SessionContext.Provider value={{ currentUser, loading, setCurrentUser, signout }}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => useContext(SessionContext);
