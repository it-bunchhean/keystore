"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

/**
 * Shared logout flow for the header dropdown and account sidebar.
 * Clears the httpOnly session via the BFF, then refreshes server components.
 */
export function useLogout(): { logout: () => Promise<void>; pending: boolean } {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const logout = useCallback(async () => {
    if (pending) return;
    setPending(true);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) {
        throw new Error("Logout failed");
      }
      toast.success("You've been logged out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Couldn't log out. Please try again.");
    } finally {
      setPending(false);
    }
  }, [pending, router]);

  return { logout, pending };
}
