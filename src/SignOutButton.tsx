"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth } from "convex/react";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  const { isAuthenticated } = useConvexAuth();
  const { signOut } = useAuthActions();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <button
      className="flex items-center space-x-2 text-[var(--text-muted)] hover:text-[var(--text-stark)] transition-colors text-xs tracking-widest uppercase group"
      onClick={() => void signOut()}
    >
      <span>[ LOGOUT ]</span>
      <LogOut className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
    </button>
  );
}
