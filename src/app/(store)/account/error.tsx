"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section
      role="alert"
      className="mx-auto flex w-full max-w-[710px] flex-col items-center py-12 text-center"
    >
      <h2 className="text-xl font-bold text-foreground">
        Something went wrong
      </h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        We couldn&apos;t load your account information. Please try again.
      </p>
      <Button
        type="button"
        variant="solid"
        onClick={reset}
        className="mt-6 h-10 rounded-md bg-primary px-8 text-primary-foreground hover:bg-primary/90 hover:no-underline active:scale-[0.99]"
      >
        Try again
      </Button>
    </section>
  );
}
