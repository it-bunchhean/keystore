import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="main"
      className="container flex min-h-screen flex-col items-center justify-center text-center"
    >
      <p className="text-sm text-muted-foreground">404</p>
      <h1 className="mt-3 text-4xl font-medium tracking-tightest sm:text-5xl">
        This page isn&apos;t here
      </h1>
      <p className="mt-4 max-w-sm text-sm text-muted-foreground">
        The page you were looking for may have moved or no longer exists.
      </p>
      <Button asChild className="mt-8">
        <Link href="/">Back to the store</Link>
      </Button>
    </main>
  );
}
