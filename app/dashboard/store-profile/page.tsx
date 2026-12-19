"use client";
import { ProfileForm, useRoleGuard } from "@/components/dashboard";

// Store manager profile page.
export default function StoreProfilePage() {
  const { allowed } = useRoleGuard(["store-manager"]);
  if (!allowed) return null;
  return <ProfileForm title="Store Manager Profile" />;
}
