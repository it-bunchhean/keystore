"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { AuthForm, type AuthMode } from "@/components/auth/auth-form";
import { AuthPanel } from "@/components/auth/auth-shell";

const content = {
  login: {
    title: "Welcome back",
    description: "Sign in to track orders and check out faster.",
  },
  register: {
    title: "Create your account",
    description: "Save your cart, track orders, and get early access to new releases.",
  },
} as const;

interface AuthDialogProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AuthDialog({
  mode,
  onModeChange,
  onClose,
  onSuccess,
}: AuthDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { title, description } = content[mode];

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="auth-modal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
      className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-none border border-border bg-background p-6 text-foreground shadow-xl backdrop:bg-ink/60 sm:p-9"
    >
      <button
        type="button"
        onClick={() => dialogRef.current?.close()}
        aria-label="Close sign in dialog"
        className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
      <AuthPanel title={title} description={description} titleId="auth-modal-title">
        <AuthForm
          mode={mode}
          onModeChange={onModeChange}
          onSuccess={onSuccess ?? onClose}
        />
      </AuthPanel>
    </dialog>
  );
}
