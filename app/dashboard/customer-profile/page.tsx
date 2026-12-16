"use client";
import { ProfileForm, useRoleGuard } from "@/components/dashboard";

// Customer profile management page.
export default function CustomerProfilePage() {
  useRoleGuard(["customer", "admin", "store-manager"]);
  return <ProfileForm title="My Profile" />;
}
