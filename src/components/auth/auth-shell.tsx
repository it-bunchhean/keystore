import type { ReactNode } from "react";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="container flex min-h-[calc(100vh-14rem)] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-xl border border-border bg-background p-8 shadow-soft sm:p-10">
        <h1 className="text-3xl font-medium tracking-tightest">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
