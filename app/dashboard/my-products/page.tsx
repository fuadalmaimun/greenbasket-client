"use client";

// My Store: my products with edit and delete (with confirmation).
import { useQuery } from "@tanstack/react-query";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DashboardLoading, useRoleGuard } from "@/components/dashboard";
import ImageUpload from "@/components/ImageUpload";
import { Badge, Button, Card, EmptyState, Input, confirmDialog, toastError, toastSuccess } from "@/components/ui";
import { api, apiError } from "@/lib/api";
import { Product } from "@/lib/types";
import { finalPrice, formatPrice } from "@/lib/utils";

export default function MyProductsPage() {
  const { allowed, isPending } = useRoleGuard(["store-manager", "admin"]);
  const router = useRouter();
  const [editing, setEditing] = useState<Product | null>(null);
  const products = useQuery({
    queryKey: ["my-products"],
    queryFn: async () => (await api.get("/manager/products")).data as Product[],
    enabled: allowed,
  });

  async function deleteProduct(product: Product) {
    if (!(await confirmDialog("Delete this product?", `${product.name} will be removed from your store.`))) return;
    try {
      await api.delete(`/manager/products/${product._id}`);
      toastSuccess("Product deleted");
      products.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    try {
      await api.patch(`/manager/products/${editing._id}`, {
        name: editing.name,
        price: Number(editing.price),
        discountPrice: editing.discountPrice ? Number(editing.discountPrice) : undefined,
        stock: Number(editing.stock),
        description: editing.description,
        image: editing.image,
      });
      toastSuccess("Product updated");
      setEditing(null);
      products.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  if (isPending || products.isLoading) return <DashboardLoading />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-green-950">My Store Products</h1>
        <Button onClick={() => router.push("/dashboard/add-product")}>
          <PlusCircle className="h-4 w-4" /> Add Product
        </Button>
      </div>

      {editing && (
        <Card className="mt-5 border-green-300">
          <h2 className="font-extrabold text-green-950">Edit: {editing.name}</h2>
          <form onSubmit={saveEdit} className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Name
              <Input className="mt-1" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </label>
            <div className="sm:col-span-2">
              <ImageUpload label="Product Image" value={editing.image} onChange={(url) => setEditing({ ...editing, image: url })} previewClassName="h-32 w-full rounded-2xl object-cover" />
            </div>
            <label className="text-sm font-semibold">Description
              <Input className="mt-1" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">Price ($)
              <Input className="mt-1" type="number" step="0.01" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
            </label>
            <label className="text-sm font-semibold">Discount Price ($)
              <Input className="mt-1" type="number" step="0.01" value={editing.discountPrice || ""} onChange={(e) => setEditing({ ...editing, discountPrice: Number(e.target.value) || undefined })} />
            </label>
            <label className="text-sm font-semibold">Stock
              <Input className="mt-1" type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} />
            </label>
            <div className="flex items-end gap-2">
              <Button type="submit" className="flex-1">Save Changes</Button>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {!products.data || products.data.length === 0 ? (
        <div className="mt-5">
          <EmptyState title="No products yet" message="Your store has no products. Add your first fresh product now." actionLabel="Add Product" onAction={() => router.push("/dashboard/add-product")} />
        </div>
      ) : (
        <Card className="mt-5 overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-green-50 text-green-900">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.data.map((product) => (
                <tr key={product._id} className="border-t border-green-50">
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={product.image} alt={product.name} className="h-11 w-11 rounded-xl object-cover" />
                      <span className="font-bold">{product.name}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3">{product.categoryName}</td>
                  <td className="px-5 py-3 font-bold">{formatPrice(finalPrice(product))} / {product.unit}</td>
                  <td className="px-5 py-3">{product.stock}</td>
                  <td className="px-5 py-3">
                    {product.stock === 0 ? <Badge tone="red">Out of stock</Badge> : product.stock <= 10 ? <Badge tone="amber">Low stock</Badge> : <Badge>In stock</Badge>}
                  </td>
                  <td className="px-5 py-3">
                    <span className="flex gap-2">
                      <Button variant="outline" className="px-3 py-1.5" onClick={() => setEditing(product)}>
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Button>
                      <Button variant="danger" className="px-3 py-1.5" onClick={() => deleteProduct(product)}>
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
