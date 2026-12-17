"use client";

// Small shadcn-style UI pieces used everywhere: Button, Card, Input...
import { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Swal from "sweetalert2";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "danger";
};

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  const styles = {
    primary: "bg-green-600 text-white hover:bg-green-700",
    outline: "border border-green-600 text-green-700 hover:bg-green-50 bg-white",
    ghost: "text-green-700 hover:bg-green-50",
    danger: "bg-red-500 text-white hover:bg-red-600",
  }[variant];
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        styles, className
      )}
      {...props}
    />
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-3xl border border-green-100 bg-white p-5 shadow-sm", className)}>
      {children}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-2xl border border-green-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100",
        className
      )}
      {...props}
    />
  );
}

// Password field with show/hide eye icon
export function PasswordInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className={cn("pr-12", className)} />
      <button
        type="button"
        aria-label={show ? "Hide password" : "Show password"}
        onClick={() => setShow(!show)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-700"
      >
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "rounded-2xl border border-green-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500",
        className
      )}
      {...props}
    />
  );
}

export function Badge({ children, tone = "green" }: { children: ReactNode; tone?: "green" | "amber" | "red" | "gray" }) {
  const tones = {
    green: "bg-green-100 text-green-700",
    amber: "bg-amber-100 text-amber-700",
    red: "bg-red-100 text-red-600",
    gray: "bg-gray-100 text-gray-600",
  }[tone];
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", tones)}>
      {children}
    </span>
  );
}

// Loading placeholder shaped like a product card
export function ProductSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-green-100 bg-white p-4">
      <div className="h-36 rounded-2xl bg-green-100" />
      <div className="mt-4 h-4 w-3/4 rounded bg-green-100" />
      <div className="mt-2 h-4 w-1/2 rounded bg-green-100" />
      <div className="mt-4 h-9 rounded-full bg-green-100" />
    </div>
  );
}

export function EmptyState({
  title, message, actionLabel, onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-green-200 bg-white px-6 py-14 text-center">
      <div className="text-5xl">🧺</div>
      <h3 className="mt-4 text-lg font-bold text-green-950">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-gray-500">{message}</p>
      {actionLabel && onAction && (
        <Button className="mt-5" onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  );
}

// Toast + confirm dialogs (SweetAlert2)
export function toastSuccess(message: string) {
  Swal.fire({ toast: true, position: "top-end", icon: "success", title: message, showConfirmButton: false, timer: 2200 });
}

export function toastError(message: string) {
  Swal.fire({ toast: true, position: "top-end", icon: "error", title: message, showConfirmButton: false, timer: 3000 });
}

export async function confirmDialog(title: string, text: string): Promise<boolean> {
  const result = await Swal.fire({
    title, text, icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, do it",
    confirmButtonColor: "#16a34a",
  });
  return result.isConfirmed;
}
