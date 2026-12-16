"use client";

// Manage Users: search, role change, activate/deactivate, approve, delete.
import { useQuery } from "@tanstack/react-query";
import { Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { DashboardLoading, statusTone, useRoleGuard } from "@/components/dashboard";
import { Badge, Button, Card, EmptyState, Select, confirmDialog, toastError, toastSuccess } from "@/components/ui";
import { api, apiError } from "@/lib/api";
import { AppUser } from "@/lib/types";

export default function ManageUsersPage() {
  const { allowed, isPending } = useRoleGuard(["admin"]);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const users = useQuery({
    queryKey: ["admin-users", debounced],
    queryFn: async () => (await api.get("/admin/users", { params: { search: debounced } })).data as AppUser[],
    enabled: allowed,
  });

  async function updateUser(user: AppUser, changes: Record<string, string>) {
    try {
      await api.patch(`/admin/users/${encodeURIComponent(user.email)}`, changes);
      toastSuccess("User updated");
      users.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  async function deleteUser(user: AppUser) {
    if (!(await confirmDialog("Delete this user?", `${user.name} (${user.email}) will be removed.`))) return;
    try {
      await api.delete(`/admin/users/${encodeURIComponent(user.email)}`);
      toastSuccess("User deleted");
      users.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  if (isPending || users.isLoading) return <DashboardLoading />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-green-950">Manage Users</h1>
      <div className="mt-5 flex max-w-md items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2.5">
        <Search className="h-4 w-4 text-gray-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className="w-full bg-transparent text-sm outline-none" />
      </div>

      {!users.data || users.data.length === 0 ? (
        <div className="mt-5"><EmptyState title="No users found" message="Try a different search word." /></div>
      ) : (
        <Card className="mt-5 overflow-x-auto p-0">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-green-50 text-green-900">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Store</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.data.map((user) => (
                <tr key={user.email} className="border-t border-green-50">
                  <td className="px-5 py-3">
                    <p className="font-bold">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </td>
                  <td className="px-5 py-3">
                    <Select value={user.role} onChange={(e) => updateUser(user, { role: e.target.value })}>
                      <option value="customer">Customer</option>
                      <option value="store-manager">Store Manager</option>
                      <option value="admin">Admin</option>
                    </Select>
                  </td>
                  <td className="px-5 py-3"><Badge tone={statusTone(user.status)}>{user.status}</Badge></td>
                  <td className="px-5 py-3">{user.storeName || "-"}</td>
                  <td className="px-5 py-3">
                    <span className="flex flex-wrap gap-2">
                      {user.status === "pending" && (
                        <>
                          <Button className="px-3 py-1.5" onClick={() => updateUser(user, { status: "active" })}>Approve</Button>
                          <Button variant="danger" className="px-3 py-1.5" onClick={() => updateUser(user, { status: "rejected" })}>Reject</Button>
                        </>
                      )}
                      {user.status === "active" && (
                        <Button variant="outline" className="px-3 py-1.5" onClick={() => updateUser(user, { status: "deactivated" })}>Deactivate</Button>
                      )}
                      {(user.status === "deactivated" || user.status === "rejected") && (
                        <Button className="px-3 py-1.5" onClick={() => updateUser(user, { status: "active" })}>Activate</Button>
                      )}
                      <Button variant="danger" className="px-3 py-1.5" onClick={() => deleteUser(user)}>
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </Button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
