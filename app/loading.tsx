import { Leaf } from "lucide-react";

// Professional loading screen while a page loads.
export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center py-32">
      <span className="animate-bounce rounded-full bg-green-600 p-4 text-white">
        <Leaf className="h-10 w-10" />
      </span>
      <p className="mt-5 text-lg font-extrabold text-green-950">
        Green<span className="text-green-600">Basket</span>
      </p>
      <p className="text-sm text-gray-500">Loading fresh groceries...</p>
    </div>
  );
}
