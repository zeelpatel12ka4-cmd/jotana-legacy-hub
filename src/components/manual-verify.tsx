import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { manuallyVerifyFromPayuDashboard } from "@/lib/admin.functions";
import { manualVerificationInput } from "@/lib/manual-verification";

export function ManualVerifyButton({ txnid, amount }: { txnid: string; amount: number }) {
  const verify = useServerFn(manuallyVerifyFromPayuDashboard);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ mihpayid: "", amount: "", paymentDate: "", note: "" });
  const [err, setErr] = useState("");
  const m = useMutation({
    mutationFn: (d: typeof f) => verify({ data: { txnid, ...d } }),
    onSuccess: r => { if (r.verified) qc.invalidateQueries({ queryKey: ["admin-dashboard"] }); },
  });
  const submit = () => {
    const p = manualVerificationInput.safeParse({ txnid, ...f });
    if (!p.success) { setErr(p.error.issues[0]?.message ?? "Check the fields"); return; }
    setErr(""); m.mutate(f);
  };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF(s => ({ ...s, [k]: e.target.value }));
  const today = new Date().toISOString().slice(0, 10);
  return <>
    <Button variant="outline" className="min-h-12 h-auto max-w-full whitespace-normal text-left" onClick={() => setOpen(true)}>
      <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />Manually verify from PayU dashboard
    </Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] w-[calc(100vw-1.5rem)] max-w-lg overflow-y-auto">
        <DialogHeader><DialogTitle>Manually verify from PayU dashboard</DialogTitle>
          <DialogDescription>Order {txnid} — stored amount ₹{amount}</DialogDescription></DialogHeader>
        <p role="note" className="rounded-md border border-destructive/40 p-3 text-sm leading-relaxed">Caution: first open the PayU dashboard and confirm this payment is <strong>successful and captured</strong> and the amount is <strong>exactly ₹{amount}</strong>. If there is no PayU proof, do not verify — no receipt will be issued. This is recorded under your admin account with your note.</p>
        <div className="grid gap-3">
          <div><Label htmlFor="mv-id">PayU payment ID (mihpayid)</Label><Input id="mv-id" inputMode="numeric" value={f.mihpayid} onChange={set("mihpayid")} /></div>
          <div><Label htmlFor="mv-amt">Amount shown in PayU (₹)</Label><Input id="mv-amt" inputMode="decimal" value={f.amount} onChange={set("amount")} /></div>
          <div><Label htmlFor="mv-date">Payment date</Label><Input id="mv-date" type="date" max={today} value={f.paymentDate} onChange={set("paymentDate")} /></div>
          <div><Label htmlFor="mv-note">Audit note</Label><Input id="mv-note" maxLength={500} placeholder="e.g. Checked PayU dashboard: success, captured, UPI" value={f.note} onChange={set("note")} /></div>
        </div>
        {err ? <p role="alert" className="text-sm text-destructive">{err}</p> : null}
        {m.data ? <p role="status" className="text-sm">{m.data.message}</p> : null}
        {m.isError ? <p role="alert" className="text-sm text-destructive">Could not complete. Refresh and try again.</p> : null}
        <Button className="min-h-11" disabled={m.isPending || m.data?.verified} onClick={submit}>{m.isPending ? "Verifying…" : "Confirm manual verification"}</Button>
      </DialogContent>
    </Dialog>
  </>;
}
