"use client";

// Payment History: my past payments with transaction IDs.
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { DashboardLoading, statusTone, useRoleGuard } from "@/components/dashboard";
import { Badge, Card, EmptyState } from "@/components/ui";
import { api } from "@/lib/api";
import { Transaction } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export default function PaymentHistoryPage() {
  const { allowed, isPending } = useRoleGuard(["customer", "admin", "store-manager"]);
  const router = useRouter();
  const payments = useQuery({
    queryKey: ["my-payments"],
    queryFn: async () => (await api.get("/payments/my")).data as Transaction[],
    enabled: allowed,
  });

  if (isPending || payments.isLoading) return <DashboardLoading />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-green-950">Payment History</h1>
      {!payments.data || payments.data.length === 0 ? (
        <div className="mt-5">
          <EmptyState title="No payments yet" message="Your completed payments will appear here with transaction IDs." actionLabel="Start Shopping" onAction={() => router.push("/shop")} />
        </div>
      ) : (
        <Card className="mt-5 overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-green-50 text-green-900">
              <tr>
                <th className="px-5 py-3">Transaction ID</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.data.map((payment) => (
                <tr key={payment._id} className="border-t border-green-50">
                  <td className="px-5 py-3 font-mono text-xs">{payment.transactionId}</td>
                  <td className="px-5 py-3 font-semibold">{payment.orderNumber}</td>
                  <td className="px-5 py-3">{payment.paymentMethod}</td>
                  <td className="px-5 py-3 font-bold">{formatPrice(payment.amount)}</td>
                  <td className="px-5 py-3"><Badge tone={statusTone(payment.paymentStatus)}>{payment.paymentStatus}</Badge></td>
                  <td className="px-5 py-3">{new Date(payment.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
