"use client";
import { ProfileForm, useRoleGuard } from "@/components/dashboard";

// Admin profile page.
export default function AdminProfilePage() {
  const { allowed } = useRoleGuard(["admin"]);
  if (!allowed) return null;
  return <ProfileForm title="Admin Profile" />;
}
