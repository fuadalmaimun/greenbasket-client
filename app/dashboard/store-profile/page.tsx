"use client";
import { ProfileForm, useRoleGuard } from "@/components/dashboard";

// Store manager profile page.
export default function StoreProfilePage() {
  useRoleGuard(["store-manager", "admin"]);
  return <ProfileForm title="Store Manager Profile" />;
}
