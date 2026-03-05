import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface CreditState {
  balance: number;
  planSlug: string;
  monthlyCredits: number;
}

export const useCredits = () => {
  const { user } = useAuth();
  const [credits, setCredits] = useState<CreditState>({ balance: 50, planSlug: "free", monthlyCredits: 50 });
  const [loading, setLoading] = useState(false);

  const fetchCredits = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("user_credits")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (data) {
      setCredits({ balance: data.balance, planSlug: data.plan_slug, monthlyCredits: data.monthly_credits });
    } else {
      // Initialize credits for new user
      await supabase.from("user_credits").insert({
        user_id: user.id,
        balance: 50,
        plan_slug: "free",
        monthly_credits: 50,
      });
      setCredits({ balance: 50, planSlug: "free", monthlyCredits: 50 });
    }
  }, [user]);

  useEffect(() => { fetchCredits(); }, [fetchCredits]);

  const deductCredits = useCallback(async (amount: number, feature: string) => {
    if (!user) return false;
    if (credits.balance < amount) return false;

    const newBalance = credits.balance - amount;
    await supabase.from("user_credits").update({ balance: newBalance }).eq("user_id", user.id);
    await supabase.from("credit_transactions").insert({
      user_id: user.id,
      amount: -amount,
      action: "deduct",
      feature,
    });
    setCredits((prev) => ({ ...prev, balance: newBalance }));
    return true;
  }, [user, credits.balance]);

  return { credits, loading, fetchCredits, deductCredits };
};
