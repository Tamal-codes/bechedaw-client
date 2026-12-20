import type { Metadata } from "next";
import OrderDetailView from "@/components/dashboard/user/OrderDetailView";
import { requireRole, toDashboardUser } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Purchase Details",
};

export default async function SellerPurchaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole(["seller"]);
  const user = toDashboardUser(session.user);
  const { id } = await params;

  return (
    <OrderDetailView
      orderId={id}
      buyer={{ name: user.name, email: user.email }}
      backHref="/dashboard/seller/purchases"
      backLabel="Back to my purchases"
    />
  );
}
