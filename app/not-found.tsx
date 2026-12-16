import Link from "next/link";
import { Button } from "@/components/ui";

// Custom 404 page for invalid routes.
export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="text-7xl">📦</div>
      <h1 className="mt-4 text-6xl font-extrabold text-green-950">404</h1>
      <h2 className="mt-2 text-2xl font-bold text-green-950">Page Not Found</h2>
      <p className="mt-2 text-gray-600">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Link href="/"><Button className="mt-7 px-8 py-3">Go to Home</Button></Link>
    </div>
  );
}
