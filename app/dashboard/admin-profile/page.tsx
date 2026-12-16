"use client";
import { ProfileForm, useRoleGuard } from "@/components/dashboard";

// Admin profile page.
export default function AdminProfilePage() {
  useRoleGuard(["admin"]);
  return <ProfileForm title="Admin Profile" />;
}
