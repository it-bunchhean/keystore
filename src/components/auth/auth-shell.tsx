import type { ReactNode } from "react";
import { useId } from "react";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="container flex min-h-[calc(100svh-14rem)] items-center justify-center py-12 sm:py-16">
      <section
        aria-labelledby="auth-panel-title"
        className="w-full max-w-md border border-border bg-background p-6 shadow-sm sm:p-9"
      >
        <AuthPanel title={title} description={description} titleId="auth-panel-title">
          {children}
        </AuthPanel>
      </section>
    </div>
  );
}

export function AuthPanel({
  title,
  description,
  titleId,
  children,
}: AuthShellProps & { titleId?: string }) {
  const generatedId = useId();
  const headingId = titleId ?? generatedId;

  return (
    <>
      <header className="text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Your KeyStore account
        </p>
        <h1 id={headingId} className="mt-3 text-3xl font-medium tracking-tightest">
          {title}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </header>
      <div className="mt-8">{children}</div>
    </>
  );
}
