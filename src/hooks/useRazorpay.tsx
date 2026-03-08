import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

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

async function callPaymentApi(session: { access_token: string }, body: Record<string, unknown>) {
  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const res = await fetch(`https://${projectId}.supabase.co/functions/v1/razorpay-payment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
      apikey: anonKey,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const useRazorpay = () => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const getSession = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error("Not authenticated");
    return session;
  }, []);

  const openCheckout = useCallback(
    async (planSlug: string, isAnnual: boolean) => {
      if (!user) {
        toast({ title: "Please sign in first", variant: "destructive" });
        return;
      }
      setLoading(true);
      try {
        const loaded = await loadRazorpayScript();
        if (!loaded) throw new Error("Failed to load payment gateway");

        const session = await getSession();
        const orderData = await callPaymentApi(session, {
          action: "create-order",
          plan_slug: planSlug,
          is_annual: isAnnual,
        });

        const options = {
          key: orderData.razorpay_key_id,
          amount: orderData.amount,
          currency: orderData.currency,
          name: "SpaceForge",
          description: `${orderData.plan_name} Plan ${isAnnual ? "(Annual)" : "(Monthly)"}`,
          order_id: orderData.order_id,
          prefill: { email: user.email },
          handler: async (response: any) => {
            try {
              await callPaymentApi(session, {
                action: "verify-payment",
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                plan_slug: planSlug,
                is_annual: isAnnual,
              });
              toast({ title: "Payment successful!", description: `Your ${orderData.plan_name} plan is now active.` });
            } catch (err: any) {
              toast({ title: "Verification failed", description: err.message, variant: "destructive" });
            }
          },
          theme: { color: "#1a6ff4" },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err: any) {
        toast({ title: "Payment error", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    },
    [user, toast, getSession]
  );

  const getPaymentHistory = useCallback(async () => {
    const session = await getSession();
    return callPaymentApi(session, { action: "payment-history" });
  }, [getSession]);

  const getSubscriptionStatus = useCallback(async () => {
    const session = await getSession();
    return callPaymentApi(session, { action: "subscription-status" });
  }, [getSession]);

  const cancelSubscription = useCallback(async (subscriptionId: string) => {
    const session = await getSession();
    return callPaymentApi(session, { action: "cancel-subscription", subscription_id: subscriptionId });
  }, [getSession]);

  const requestRefund = useCallback(async (paymentId: string) => {
    const session = await getSession();
    return callPaymentApi(session, { action: "refund", payment_id: paymentId });
  }, [getSession]);

  const createSubscription = useCallback(
    async (planSlug: string, isAnnual: boolean) => {
      if (!user) {
        toast({ title: "Please sign in first", variant: "destructive" });
        return;
      }
      setLoading(true);
      try {
        const loaded = await loadRazorpayScript();
        if (!loaded) throw new Error("Failed to load payment gateway");

        const session = await getSession();
        const subData = await callPaymentApi(session, {
          action: "create-subscription",
          plan_slug: planSlug,
          is_annual: isAnnual,
        });

        const options = {
          key: subData.razorpay_key_id,
          subscription_id: subData.subscription_id,
          name: "SpaceForge",
          description: `${subData.plan_name} Plan (Auto-Renew)`,
          prefill: { email: user.email },
          handler: async (response: any) => {
            try {
              await callPaymentApi(session, {
                action: "verify-payment",
                razorpay_order_id: response.razorpay_order_id || subData.subscription_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                plan_slug: planSlug,
                is_annual: isAnnual,
              });
              toast({ title: "Subscription activated!", description: `Your ${subData.plan_name} plan will auto-renew.` });
            } catch (err: any) {
              toast({ title: "Verification failed", description: err.message, variant: "destructive" });
            }
          },
          theme: { color: "#1a6ff4" },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err: any) {
        toast({ title: "Subscription error", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    },
    [user, toast, getSession]
  );

  return {
    openCheckout,
    createSubscription,
    getPaymentHistory,
    getSubscriptionStatus,
    cancelSubscription,
    requestRefund,
    loading,
  };
};
