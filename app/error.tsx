"use client";

// Friendly error page for unexpected errors.
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <AlertTriangle className="mx-auto h-20 w-20 text-red-500" />
      <h1 className="mt-5 text-3xl font-extrabold text-green-950">Oops!</h1>
      <h2 className="mt-1 text-xl font-bold text-green-950">Something went wrong</h2>
      <p className="mt-2 text-gray-600">Please try again later.</p>
      <div className="mt-7 flex justify-center gap-3">
        <Button onClick={reset} className="px-8 py-3">Try Again</Button>
        <Link href="/"><Button variant="outline" className="px-8 py-3">Go to Home</Button></Link>
      </div>
    </div>
  );
}
