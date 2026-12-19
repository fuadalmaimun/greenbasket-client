"use client";
import { ProfileForm, useRoleGuard } from "@/components/dashboard";

// Customer profile management page.
export default function CustomerProfilePage() {
  const { allowed } = useRoleGuard(["customer"]);
  if (!allowed) return null;
  return <ProfileForm title="My Profile" />;
}
