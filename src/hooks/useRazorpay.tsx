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

export const useRazorpay = () => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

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

        const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
        const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
        const { data: { session } } = await supabase.auth.getSession();

        // Create order
        const createRes = await fetch(
          `https://${projectId}.supabase.co/functions/v1/razorpay-payment`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session?.access_token}`,
              apikey: anonKey,
            },
            body: JSON.stringify({ action: "create-order", plan_slug: planSlug, is_annual: isAnnual }),
          }
        );

        const orderData = await createRes.json();
        if (!createRes.ok) throw new Error(orderData.error || "Failed to create order");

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
              const verifyRes = await fetch(
                `https://${projectId}.supabase.co/functions/v1/razorpay-payment`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session?.access_token}`,
                    apikey: anonKey,
                  },
                  body: JSON.stringify({
                    action: "verify-payment",
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    plan_slug: planSlug,
                    is_annual: isAnnual,
                  }),
                }
              );
              const verifyData = await verifyRes.json();
              if (!verifyRes.ok) throw new Error(verifyData.error);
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
    [user, toast]
  );

  return { openCheckout, loading };
};
