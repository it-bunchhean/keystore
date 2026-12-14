import type { Metadata } from "next";
import { AdminOrderDetail } from "@/components/admin/admin-order-detail";

export const metadata: Metadata = { title: "Order" };

interface AdminOrderPageProps {
  params: { id: string };
}

export default function AdminOrderPage({ params }: AdminOrderPageProps) {
  return <AdminOrderDetail orderId={params.id} />;
}
