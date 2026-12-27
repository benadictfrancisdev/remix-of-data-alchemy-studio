import { useState, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { clearPlanUsage, fetchPlanUsage } from "@/lib/planLimits";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

async function callPaymentApi(body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("razorpay-payment", { body });
  if (error) {
    // The real reason is in the response body, not in the generic client message.
    let message = error.message || "Request failed";
    try {
      const ctx = (error as { context?: Response }).context;
      const parsed = ctx && typeof ctx.clone === "function" ? await ctx.clone().json() : null;
      if (parsed?.error) message = parsed.error;
    } catch { /* keep the generic message */ }
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

export type CheckoutPhase = "idle" | "starting" | "paying" | "confirming" | "active" | "waiting";
const wait = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });

/** Asks the server for the account's plan until the payment confirmation has switched it to Pro. */
async function waitForPro(attempts = 10, gapMs = 3000): Promise<boolean> {
  for (let i = 0; i < attempts; i++) {
    clearPlanUsage();
    try { if ((await fetchPlanUsage()).plan.id === "pro") return true; } catch { /* try again */ }
    await wait(gapMs);
  }
  return false;
}

export const useRazorpay = () => {
  const [phase, setPhase] = useState<CheckoutPhase>("idle");
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  /**
   * Opens Razorpay Checkout for the Pro subscription. The checkout callback changes nothing on
   * the account: Pro is switched on by the server once Razorpay confirms the payment, and this
   * only waits for that to show up.
   */
  const subscribePro = useCallback(async () => {
    if (!user) return;
    setError(null); setPhase("starting");
    try {
      if (!(await loadRazorpayScript())) throw new Error("The payment window could not be loaded. Check your connection and try again.");
      const sub = await callPaymentApi({ action: "create-subscription" });
      const confirm = async () => { setPhase("confirming"); setPhase((await waitForPro()) ? "active" : "waiting"); };
      const rzp = new window.Razorpay({
        key: sub.razorpay_key_id,
        subscription_id: sub.subscription_id,
        name: "SpaceForge",
        description: "Pro, billed monthly",
        prefill: { email: user.email },
        handler: () => { void confirm(); },
        modal: { ondismiss: () => setPhase((p) => (p === "paying" ? "idle" : p)) },
        theme: { color: "#111111" },
      });
      rzp.on("payment.failed", (res: any) => { setError(res?.error?.description || "The payment did not go through. You have not been charged."); setPhase("idle"); });
      setPhase("paying");
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout could not be started. Please try again.");
      setPhase("idle");
    }
  }, [user]);

  /** Asks the server to stop the Pro renewal. Throws with a readable reason on failure. */
  const cancelPro = useCallback(async () => {
    if (!user) throw new Error("Sign in to manage your subscription.");
    return callPaymentApi({ action: "cancel-subscription" });
  }, [user]);

  const getPaymentHistory = useCallback(async () => {
    if (!user) return null;
    return callPaymentApi({ action: "payment-history", userId: user.id });
  }, [user]);

  const getSubscriptionStatus = useCallback(async () => {
    if (!user) return null;
    return callPaymentApi({ action: "subscription-status", userId: user.id });
  }, [user]);

  const requestRefund = useCallback(async (paymentId: string) => {
    if (!user) return null;
    return callPaymentApi({ action: "refund", payment_id: paymentId, userId: user.id });
  }, [user]);

  return { subscribePro, cancelPro, getPaymentHistory, getSubscriptionStatus, requestRefund, phase, error, loading: phase === "starting" || phase === "confirming" };
};
