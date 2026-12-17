import type { Metadata } from "next";
import OrderDetailView from "@/components/dashboard/user/OrderDetailView";
import { requireRole, toDashboardUser } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Order Details",
};

export default async function UserOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole(["user"]);
  const user = toDashboardUser(session.user);
  const { id } = await params;

  return (
    <OrderDetailView
      orderId={id}
      buyer={{ name: user.name, email: user.email }}
    />
  );
}
