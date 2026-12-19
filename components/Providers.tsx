"use client";

// App-wide providers: TanStack Query (data fetching) + Cart state.
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ReactNode, useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { CartProvider } from "@/lib/cart";

// When the logged-in account changes (logout, or login as another
// user without a page reload), drop every cached query. Otherwise
// the previous account's profile/orders can show for the new user.
function AccountCacheGuard() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const previousUserId = useRef<string | null>(null);
  const userId = session?.user?.id || null;

  useEffect(() => {
    if (previousUserId.current !== null && previousUserId.current !== userId) {
      queryClient.clear();
    }
    previousUserId.current = userId;
  }, [userId, queryClient]);

  return null;
}

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <AccountCacheGuard />
      <CartProvider>{children}</CartProvider>
    </QueryClientProvider>
  );
}
