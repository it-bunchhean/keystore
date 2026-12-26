"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { adminService } from "@/services";
import type { AdminLoginPayload, AdminUser } from "@/types";

interface AdminSessionContextValue {
  user: AdminUser | null;
  signIn: (payload: AdminLoginPayload) => Promise<AdminUser>;
  signOut: () => void;
}

const AdminSessionContext = createContext<AdminSessionContextValue | null>(null);

/**
 * In-memory admin session for the dashboard.
 *
 * Deliberately does not persist credentials or tokens. A hard refresh signs the
 * admin out again. TODO(spring-boot): replace this with the real, server-side
 * session mechanism agreed with the backend team.
 */
export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);

  const signIn = useCallback(async (payload: AdminLoginPayload) => {
    const session = await adminService.signIn(payload);
    setUser(session.user);
    return session.user;
  }, []);

  const signOut = useCallback(() => {
    adminService.signOut();
    setUser(null);
  }, []);

  const value = useMemo<AdminSessionContextValue>(
    () => ({ user, signIn, signOut }),
    [user, signIn, signOut],
  );

  return (
    <AdminSessionContext.Provider value={value}>
      {children}
    </AdminSessionContext.Provider>
  );
}

export function useAdminSession(): AdminSessionContextValue {
  const context = useContext(AdminSessionContext);
  if (!context) {
    throw new Error("useAdminSession must be used inside <AdminSessionProvider>.");
  }
  return context;
}
