import { Toaster } from "@/components/ui/sonner";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CartProvider } from "@/hooks/use-cart";
import { getCurrentUser } from "@/lib/auth/session";

export default async function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <CartProvider>
      <SiteHeader user={user} />
      <main id="main">{children}</main>
      <SiteFooter />
      <Toaster position="bottom-right" />
    </CartProvider>
  );
}
