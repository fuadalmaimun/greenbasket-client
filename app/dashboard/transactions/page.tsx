"use client";

// Transactions (admin): all payments, filter by payment status,
// plus coupon creation (bonus feature).
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DashboardLoading, statusTone, useRoleGuard } from "@/components/dashboard";
import { Badge, Button, Card, EmptyState, Input, Select, confirmDialog, toastError, toastSuccess } from "@/components/ui";
import { api, apiError } from "@/lib/api";
import { Transaction } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export default function TransactionsPage() {
  const { allowed, isPending } = useRoleGuard(["admin"]);
  const [status, setStatus] = useState("");
  const [coupon, setCoupon] = useState({ code: "", discountPercent: "", usageLimit: "100" });

  const transactions = useQuery({
    queryKey: ["admin-transactions", status],
    queryFn: async () => (await api.get("/admin/transactions", { params: { status } })).data as Transaction[],
    enabled: allowed,
  });
  const coupons = useQuery({
    queryKey: ["admin-coupons"],
    queryFn: async () => (await api.get("/admin/coupons")).data,
    enabled: allowed,
  });

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/admin/coupons", {
        code: coupon.code,
        discountPercent: Number(coupon.discountPercent),
        usageLimit: Number(coupon.usageLimit),
      });
      toastSuccess("Coupon created");
      setCoupon({ code: "", discountPercent: "", usageLimit: "100" });
      coupons.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  async function toggleCoupon(couponItem: any) {
    const cancelling = couponItem.active !== false;
    if (cancelling && !(await confirmDialog("Cancel this coupon?", `${couponItem.code} will stop working at checkout.`))) return;
    try {
      await api.patch(`/admin/coupons/${couponItem._id}`, { active: !cancelling });
      toastSuccess(cancelling ? "Coupon cancelled" : "Coupon activated");
      coupons.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  if (isPending || transactions.isLoading) return <DashboardLoading />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-green-950">Transactions</h1>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All payments</option>
          <option value="Paid">Paid</option>
          <option value="Unpaid">Unpaid</option>
        </Select>
      </div>

      {!transactions.data || transactions.data.length === 0 ? (
        <div className="mt-5"><EmptyState title="No transactions yet" message="Completed payments will appear here." /></div>
      ) : (
        <Card className="mt-5 overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-green-50 text-green-900">
              <tr>
                <th className="px-5 py-3">Transaction ID</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.data.map((t) => (
                <tr key={t._id} className="border-t border-green-50">
                  <td className="px-5 py-3 font-mono text-xs">{t.transactionId}</td>
                  <td className="px-5 py-3 font-semibold">{t.orderNumber}</td>
                  <td className="px-5 py-3">{t.customerName}</td>
                  <td className="px-5 py-3 font-bold">{formatPrice(t.amount)}</td>
                  <td className="px-5 py-3"><Badge tone={statusTone(t.paymentStatus)}>{t.paymentStatus}</Badge></td>
                  <td className="px-5 py-3">{new Date(t.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Card className="mt-6">
        <h2 className="font-extrabold text-green-950">Discount Coupons</h2>
        <form onSubmit={createCoupon} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <Input required placeholder="Coupon code, e.g. FRESH15" value={coupon.code} onChange={(e) => setCoupon({ ...coupon, code: e.target.value })} />
          <Input required type="number" min="1" max="90" placeholder="Discount %" value={coupon.discountPercent} onChange={(e) => setCoupon({ ...coupon, discountPercent: e.target.value })} />
          <Input type="number" min="1" placeholder="Usage limit" value={coupon.usageLimit} onChange={(e) => setCoupon({ ...coupon, usageLimit: e.target.value })} />
          <Button type="submit">Create Coupon</Button>
        </form>
        <div className="mt-4 space-y-2">
          {(coupons.data || []).map((c: any) => (
            <div key={c._id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-green-100 px-4 py-2.5">
              <span className="font-bold">{c.code}</span>
              <span className="text-sm text-gray-500">{c.discountPercent}% off • used {c.usedCount}/{c.usageLimit}</span>
              <Badge tone={c.active === false ? "red" : "green"}>{c.active === false ? "Cancelled" : "Active"}</Badge>
              <span className="ml-auto">
                {c.active === false ? (
                  <Button className="px-3 py-1.5" onClick={() => toggleCoupon(c)}>Activate</Button>
                ) : (
                  <Button variant="danger" className="px-3 py-1.5" onClick={() => toggleCoupon(c)}>Cancel Coupon</Button>
                )}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
