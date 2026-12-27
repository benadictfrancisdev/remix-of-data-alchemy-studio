import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { EmailAuthProvider, GoogleAuthProvider, deleteUser, reauthenticateWithCredential, reauthenticateWithPopup, signOut } from "firebase/auth";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";
import { clearAllDatasets, listDatasets } from "@/lib/datasetLibrary";
import { deleteFullDataset } from "@/lib/fullDatasetStore";
import { clearPlanUsage } from "@/lib/planLimits";

/** Removes everything this browser kept for the account: datasets, dashboards and settings. */
async function clearBrowserData(uid: string) {
  for (const d of listDatasets()) {
    await deleteFullDataset(uid, d.id).catch(() => {});
    await deleteFullDataset(uid, `${d.id}:cleaned`).catch(() => {});
  }
  clearAllDatasets();
  const marks = [uid, encodeURIComponent(uid)];
  for (const store of [localStorage, sessionStorage]) {
    for (const key of Object.keys(store)) if (marks.some(m => key.includes(m))) store.removeItem(key);
  }
  clearPlanUsage();
}

/** Settings: permanent account deletion, confirmed by typing DELETE and signing in again. */
export default function DeleteAccount() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fbUser = auth.currentUser;
  const usesPassword = Boolean(fbUser?.providerData.some(p => p.providerId === "password"));
  const ready = confirm.trim() === "DELETE" && (!usesPassword || password.length > 0) && !busy;

  const run = async () => {
    const user = auth.currentUser;
    if (!user || !ready) return;
    setBusy(true); setError("");
    try {
      // 1. Prove it is really you. Nothing has been deleted if this fails.
      try {
        if (usesPassword && user.email) await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
        else await reauthenticateWithPopup(user, new GoogleAuthProvider());
      } catch (e) {
        setError(`${authErrorMessage(e, "login")} Nothing was deleted.`);
        return;
      }
      // 2. Remove the account's data on the server (this also cancels Pro).
      const { data, error: fnError } = await supabase.functions.invoke("delete-account", { body: { confirm: "DELETE" } });
      if (fnError || !data?.success) {
        let message = data?.error as string | undefined;
        try { const ctx = (fnError as { context?: Response } | null)?.context; const body = ctx && typeof ctx.clone === "function" ? await ctx.clone().json() : null; if (body?.error) message = body.error; } catch { /* keep message */ }
        setError(message ?? "Your account could not be deleted. Nothing was removed; please try again.");
        return;
      }
      // 3. Remove what this browser kept, then the sign-in itself.
      await clearBrowserData(user.uid);
      try { await deleteUser(user); }
      catch {
        await signOut(auth).catch(() => {});
        navigate("/contact", { replace: true });
        toast.error("Your data has been deleted, but your sign-in could not be removed automatically.", { description: "Please email us and we will remove it.", duration: 20000 });
        return;
      }
      setOpen(false);
      navigate("/", { replace: true });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally { setBusy(false); }
  };

  return (
    <section className="mt-12 rounded-lg border border-destructive/40 p-5" aria-labelledby="delete-account-heading">
      <h2 id="delete-account-heading" className="text-xl font-semibold text-foreground">Delete account</h2>
      <p className="mt-2 text-sm text-muted-foreground">Permanently removes your account and everything saved to it: datasets, dashboards, share links, chat history, plan and payment history. A running Pro subscription is cancelled immediately and is not refunded. This cannot be undone.</p>
      <Dialog open={open} onOpenChange={o => { if (!busy) { setOpen(o); setError(""); setConfirm(""); setPassword(""); } }}>
        <DialogTrigger asChild>
          <Button variant="destructive" className="mt-4"><Trash2 className="h-4 w-4" />Delete my account</Button>
        </DialogTrigger>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete your account?</DialogTitle>
            <DialogDescription>Your data will be removed from our servers and from this browser, your share links will stop working, and your sign-in will be deleted. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <label className="grid gap-1.5 text-sm">Type DELETE to confirm
              <Input value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="off" autoCapitalize="characters" disabled={busy} />
            </label>
            {usesPassword ? (
              <label className="grid gap-1.5 text-sm">Your password
                <Input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" disabled={busy} />
              </label>
            ) : <p className="text-sm text-muted-foreground">You will be asked to sign in with Google once more to confirm it is you.</p>}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>Keep my account</Button>
            <Button variant="destructive" onClick={run} disabled={!ready}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Delete permanently</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
