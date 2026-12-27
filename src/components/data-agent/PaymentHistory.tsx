import { useState, useEffect } from "react";
import { useRazorpay } from "@/hooks/useRazorpay";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, formatDate, formatNumber, isCurrency } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, AlertTriangle, RefreshCw } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Payment {
  id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount_inr: number;
  status: string;
  created_at: string;
  metadata?: { currency?: string } | null;
}

// Newer payments carry their currency; older rows only have a bare amount.
const money = (p: Payment) => isCurrency(p.metadata?.currency) ? formatCurrency(p.amount_inr, p.metadata.currency) : formatNumber(p.amount_inr);

interface Subscription {
  id: string;
  plan_name: string;
  plan_slug: string;
  status: string;
  starts_at: string | null;
  expires_at: string | null;
}

const PaymentHistory = () => {
  const { getPaymentHistory, requestRefund } = useRazorpay();
  const { toast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [fetching, setFetching] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchData = async () => {
    setFetching(true);
    try {
      const data = await getPaymentHistory();
      setPayments(data.payments || []);
    } catch (err: any) {
      toast({ title: "Failed to load history", description: err.message, variant: "destructive" });
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRefund = async (paymentId: string) => {
    setActionLoading(paymentId);
    try {
      await requestRefund(paymentId);
      toast({ title: "Refund initiated" });
      fetchData();
    } catch (err: any) {
      toast({ title: "Refund failed", description: err.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  // Policy: payments are not refunded, so no refund action is offered.
  const isRefundable = (_payment: Payment) => false;

  const statusColor = (status: string) => {
    switch (status) {
      case "active": return "default";
      case "captured": return "default";
      case "cancelled": return "destructive";
      case "refunded": return "secondary";
      default: return "outline";
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }


  return (
    <div className="space-y-6">
      {/* Payment History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Payment History</CardTitle>
            <CardDescription>Your recent transactions</CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchData} disabled={fetching}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No payments yet.</p>
          ) : (
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Order ID</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="text-sm">{formatDate(p.created_at)}</TableCell>
                      <TableCell className="font-medium">{money(p)}</TableCell>
                      <TableCell><Badge variant={statusColor(p.status)}>{p.status}</Badge></TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono">{p.razorpay_order_id?.slice(0, 16)}...</TableCell>
                      <TableCell className="text-right">
                        {isRefundable(p) && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" disabled={actionLoading === p.id}>
                                {actionLoading === p.id ? <Loader2 className="w-3 h-3 animate-spin" /> : (
                                  <><AlertTriangle className="w-3 h-3 mr-1" /> Refund</>
                                )}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Request Refund?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {money(p)} will be refunded. Your subscription and credits will be adjusted.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleRefund(p.id)}>Confirm Refund</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentHistory;
