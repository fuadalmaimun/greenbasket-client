"use client";

// Add Product: image upload (ImgBB via server) + product form.
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useRoleGuard } from "@/components/dashboard";
import ImageUpload from "@/components/ImageUpload";
import { Button, Card, Input, Select, toastError, toastSuccess } from "@/components/ui";
import { api, apiError, fetchCategories } from "@/lib/api";

export default function AddProductPage() {
  useRoleGuard(["store-manager", "admin"]);
  const router = useRouter();
  const categories = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const [form, setForm] = useState({
    name: "", description: "", image: "", category: "vegetables",
    unit: "kg", price: "", discountPrice: "", stock: "",
  });
  const [saving, setSaving] = useState(false);

  function update(key: string, value: string) {
    setForm({ ...form, [key]: value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/manager/products", {
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
        stock: Number(form.stock),
      });
      toastSuccess("Product added successfully!");
      router.push("/dashboard/my-products");
    } catch (error) {
      toastError(apiError(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-extrabold text-green-950">Add Product</h1>
      <Card className="mt-5">
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <ImageUpload label="Product Image" value={form.image} onChange={(url) => update("image", url)} previewClassName="h-40 w-full rounded-2xl object-cover" />
          </div>
          <label className="text-sm font-semibold">Product Name
            <Input className="mt-1" required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Organic Broccoli" />
          </label>
          <label className="text-sm font-semibold">Category
            <Select className="mt-1 w-full" value={form.category} onChange={(e) => update("category", e.target.value)}>
              {(categories.data || []).map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
            </Select>
          </label>
          <label className="text-sm font-semibold sm:col-span-2">Description
            <Input className="mt-1" value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Fresh and healthy..." />
          </label>
          <label className="text-sm font-semibold">Price ($)
            <Input className="mt-1" type="number" step="0.01" min="0" required value={form.price} onChange={(e) => update("price", e.target.value)} />
          </label>
          <label className="text-sm font-semibold">Discount Price ($, optional)
            <Input className="mt-1" type="number" step="0.01" min="0" value={form.discountPrice} onChange={(e) => update("discountPrice", e.target.value)} />
          </label>
          <label className="text-sm font-semibold">Unit
            <Select className="mt-1 w-full" value={form.unit} onChange={(e) => update("unit", e.target.value)}>
              {["kg", "piece", "litre", "dozen", "pack", "box", "bundle", "jar", "loaf", "cup", "bowl"].map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </Select>
          </label>
          <label className="text-sm font-semibold">Stock Quantity
            <Input className="mt-1" type="number" min="0" required value={form.stock} onChange={(e) => update("stock", e.target.value)} />
          </label>
          <Button type="submit" disabled={saving} className="py-3 sm:col-span-2">
            {saving ? "Adding..." : "Add Product"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
