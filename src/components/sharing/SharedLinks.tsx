import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Loader2, Lock, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { invokeEdgeFunction } from "@/lib/edgeFunctions";
import { formatDate, formatNumber } from "@/lib/format";

interface SharedLink {
  id: string;
  share_token: string;
  title: string;
  dataset_name: string | null;
  is_password_protected: boolean;
  is_active: boolean;
  expires_at: string | null;
  view_count: number;
  created_at: string;
}
type Reply<T = undefined> = { success: boolean; data?: T; error?: string };

async function call<T = undefined>(body: Record<string, unknown>): Promise<T | undefined> {
  const { data, error } = await invokeEdgeFunction<Reply<T>>("share-dashboard", body);
  if (error || !data?.success) throw new Error(data?.error || error?.message || "The request did not complete");
  return data.data;
}

export const linkStatus = (link: Pick<SharedLink, "is_active" | "expires_at">, now = Date.now()) =>
  !link.is_active ? "Revoked" : link.expires_at && new Date(link.expires_at).getTime() <= now ? "Expired" : "Active";

/** Settings: every share link the account has made, with a way to switch each one off. */
export default function SharedLinks() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<{ link: SharedLink; action: "revoke" | "delete" } | null>(null);
  const key = ["shared-links", user?.id];

  const links = useQuery({ queryKey: key, queryFn: () => call<SharedLink[]>({ action: "list" }), enabled: Boolean(user), retry: false });
  const change = useMutation({
    mutationFn: ({ link, action }: { link: SharedLink; action: "revoke" | "delete" }) => call({ action, id: link.id }),
    onSuccess: (_, { action }) => {
      toast.success(action === "revoke" ? "Link revoked. It no longer opens for anyone." : "Link deleted");
      void queryClient.invalidateQueries({ queryKey: key });
      void queryClient.invalidateQueries({ queryKey: ["plan-usage"] });
    },
    onError: (err: Error) => toast.error(err.message),
    onSettled: () => setPending(null),
  });

  const copy = async (link: SharedLink) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/shared/${link.share_token}`);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  if (!user) return null;
  const rows = links.data ?? [];

  return (
    <section className="mt-12" aria-labelledby="shared-links-heading" aria-busy={links.isLoading}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="shared-links-heading" className="text-xl font-semibold text-foreground">Shared links</h2>
        <Button variant="ghost" size="sm" onClick={() => links.refetch()} disabled={links.isFetching}>
          <RefreshCw className={`h-4 w-4 ${links.isFetching ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Anyone with a link sees that dashboard's tiles only, never your rows or other dashboards. Revoke a link to switch it off at once.
      </p>

      {links.isLoading && (
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading your links…</p>
      )}
      {links.isError && (
        <div role="alert" className="mt-6 rounded-lg border border-border bg-card px-4 py-3 text-sm">
          <p className="text-destructive">Your shared links could not be loaded: {(links.error as Error).message}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => links.refetch()}>Try again</Button>
        </div>
      )}
      {links.isSuccess && rows.length === 0 && (
        <p className="mt-6 rounded-lg border border-border bg-card px-4 py-6 text-sm text-muted-foreground">You have not shared any dashboards yet.</p>
      )}

      {rows.length > 0 && (
        <ul className="mt-6 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {rows.map((link) => {
            const status = linkStatus(link);
            return (
              <li key={link.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-medium text-foreground">
                    <span className="truncate">{link.title}</span>
                    {link.is_password_protected && <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-label="Password protected" />}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <span className={status === "Active" ? "text-foreground" : ""}>{status}</span>
                    {" · "}Created {formatDate(link.created_at)}
                    {" · "}{formatNumber(link.view_count ?? 0)} {link.view_count === 1 ? "view" : "views"}
                    {link.expires_at && status === "Active" ? ` · Expires ${formatDate(link.expires_at)}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {status === "Active" ? (
                    <>
                      <Button variant="outline" size="sm" onClick={() => copy(link)}><Copy className="h-4 w-4" /> Copy link</Button>
                      <Button variant="outline" size="sm" onClick={() => setPending({ link, action: "revoke" })}>Revoke</Button>
                    </>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => setPending({ link, action: "delete" })}>Delete</Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AlertDialog open={Boolean(pending)} onOpenChange={(open) => { if (!open && !change.isPending) setPending(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pending?.action === "revoke" ? "Revoke this link?" : "Delete this link?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.action === "revoke"
                ? `“${pending.link.title}” will stop opening for everyone who has the link. This cannot be undone; share again to make a new link.`
                : `“${pending?.link.title}” will be removed from this list for good.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={change.isPending}>Keep link</AlertDialogCancel>
            <AlertDialogAction disabled={change.isPending} onClick={(e) => { e.preventDefault(); if (pending) change.mutate(pending); }}>
              {change.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {pending?.action === "revoke" ? "Revoke link" : "Delete link"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
