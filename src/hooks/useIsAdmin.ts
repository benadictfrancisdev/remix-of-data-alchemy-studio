import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { fetchPlanUsage } from "@/lib/planLimits";

/** Whether the signed-in account has the admin role, as reported by the server. */
export function useIsAdmin() {
  const { user, loading } = useAuth();
  const query = useQuery({ queryKey: ["plan-usage", user?.id], queryFn: fetchPlanUsage, enabled: Boolean(user), retry: false, staleTime: 5 * 60 * 1000 });
  return { isAdmin: Boolean(user && query.data?.is_admin), checking: loading || (Boolean(user) && query.isLoading) };
}
