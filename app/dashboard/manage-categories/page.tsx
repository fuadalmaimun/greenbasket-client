"use client";

// Manage Categories: full CRUD with category image.
import { useQuery } from "@tanstack/react-query";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { DashboardLoading, useRoleGuard } from "@/components/dashboard";
import ImageUpload from "@/components/ImageUpload";
import { Button, Card, EmptyState, Input, confirmDialog, toastError, toastSuccess } from "@/components/ui";
import { api, apiError, fetchCategories } from "@/lib/api";
import { Category } from "@/lib/types";

export default function ManageCategoriesPage() {
  const { allowed, isPending } = useRoleGuard(["admin"]);
  const categories = useQuery({ queryKey: ["categories"], queryFn: fetchCategories, enabled: allowed });
  const [form, setForm] = useState({ name: "", image: "" });
  const [editing, setEditing] = useState<Category | null>(null);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/admin/categories", form);
      toastSuccess("Category added");
      setForm({ name: "", image: "" });
      categories.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    try {
      await api.patch(`/admin/categories/${editing._id}`, { name: editing.name, image: editing.image });
      toastSuccess("Category updated");
      setEditing(null);
      categories.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  async function deleteCategory(category: Category) {
    if (!(await confirmDialog("Delete this category?", `${category.name} will be removed.`))) return;
    try {
      await api.delete(`/admin/categories/${category._id}`);
      toastSuccess("Category deleted");
      categories.refetch();
    } catch (error) {
      toastError(apiError(error));
    }
  }

  if (isPending || categories.isLoading) return <DashboardLoading />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-green-950">Manage Categories</h1>

      <Card className="mt-5">
        <h2 className="font-extrabold text-green-950">Add New Category</h2>
        <form onSubmit={addCategory} className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Input required placeholder="Category name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <ImageUpload label="Category Image" value={form.image} onChange={(url) => setForm({ ...form, image: url })} previewClassName="h-24 w-full rounded-2xl object-cover" />
          <Button type="submit"><PlusCircle className="h-4 w-4" /> Add Category</Button>
        </form>
      </Card>

      {editing && (
        <Card className="mt-5 border-green-300">
          <h2 className="font-extrabold text-green-950">Edit Category</h2>
          <form onSubmit={saveEdit} className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <ImageUpload label="Category Image" value={editing.image} onChange={(url) => setEditing({ ...editing, image: url })} previewClassName="h-24 w-full rounded-2xl object-cover" />
            <span className="flex gap-2">
              <Button type="submit">Save</Button>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            </span>
          </form>
        </Card>
      )}

      {!categories.data || categories.data.length === 0 ? (
        <div className="mt-5"><EmptyState title="No categories yet" message="Add your first grocery category above." /></div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.data.map((category) => (
            <Card key={category._id} className="p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={category.image} alt={category.name} className="h-28 w-full rounded-2xl object-cover" />
              <p className="mt-3 font-bold text-green-950">{category.name}</p>
              <p className="text-xs text-gray-500">/{category.slug}</p>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" className="flex-1 px-3 py-1.5" onClick={() => setEditing(category)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" className="flex-1 px-3 py-1.5" onClick={() => deleteCategory(category)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
