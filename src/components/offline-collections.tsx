import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { actOnOfflineCollection, recordOfflineCollection } from "@/lib/admin.functions";

type Collection = { id: string; amount: number; collected_on: string; mode: string; reference: string | null; notes: string | null; status: string; recorded_by_email: string | null; reversal_reason: string | null };
type Sum = { expected: number; received: number; pending: number; outstanding: number; excess: number };
type Interest = { id: string; donor_name: string; donor_phone: string; category: string; preferred_method: string; collections: Collection[]; collection: Sum };

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const field = "min-h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const statusLabel: Record<string, string> = { pending: "Awaiting verification — not counted", verified: "Verified received", reversed: "Reversed — not counted" };

function Figures({ s }: { s: Sum }) {
  return (
    <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
      <div><dt className="text-muted-foreground">Expected (interest)</dt><dd className="font-bold">{inr(s.expected)}</dd></div>
      <div><dt className="text-muted-foreground">Verified received</dt><dd className="font-bold">{inr(s.received)}</dd></div>
      <div><dt className="text-muted-foreground">Outstanding</dt><dd className="font-bold">{inr(s.outstanding)}</dd></div>
      <div><dt className="text-muted-foreground">Pending verification</dt><dd className="font-bold">{inr(s.pending)}</dd></div>
      {s.excess > 0 ? <div className="col-span-full"><dt className="sr-only">Excess</dt><dd className="font-bold text-destructive">Received exceeds expected by {inr(s.excess)}</dd></div> : null}
    </dl>
  );
}

function InterestCollections({ r }: { r: Interest }) {
  const qc = useQueryClient();
  const record = useServerFn(recordOfflineCollection);
  const act = useServerFn(actOnOfflineCollection);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
  const add = useMutation({
    mutationFn: (v: Record<string, unknown>) => record({ data: v }),
    onSuccess: () => { setMsg({ ok: true, text: "Collection recorded. It counts as received only after verification." }); setOpen(false); refresh(); },
    onError: () => setMsg({ ok: false, text: "Could not record. Check amount (positive, max 2 decimals) and date (not in future)." }),
  });
  const action = useMutation({
    mutationFn: (v: { id: string; action: "verify" } | { id: string; action: "reverse"; reason: string }) => act({ data: v }),
    onSuccess: (_d, v) => { setMsg({ ok: true, text: v.action === "verify" ? "Collection verified as received." : "Collection reversed." }); refresh(); },
    onError: () => setMsg({ ok: false, text: "Action failed. Refresh and try again." }),
  });

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!window.confirm(`Record ${inr(Number(f["amount"]) || 0)} ${f["mode"]} from ${r.donor_name}? It will await verification.`)) return;
    add.mutate({ interestId: r.id, ...f });
  }
  function verify(c: Collection) {
    if (window.confirm(`Confirm ${inr(c.amount)} was actually received from ${r.donor_name}? Verified records cannot be edited.`)) action.mutate({ id: c.id, action: "verify" });
  }
  function reverse(c: Collection) {
    const reason = window.prompt(`Reason for reversing ${inr(c.amount)} (kept for audit):`);
    if (reason && reason.trim().length >= 3) action.mutate({ id: c.id, action: "reverse", reason });
  }

  return (
    <article aria-label={`Offline collections for ${r.donor_name}`} className="min-w-0 rounded-lg border bg-card p-4 text-card-foreground">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-bold [overflow-wrap:anywhere]">{r.donor_name}</h3>
        <span className="text-sm text-muted-foreground [overflow-wrap:anywhere]">{r.donor_phone} · Purpose: {r.category}</span>
      </div>
      <Figures s={r.collection} />
      {r.collections.length > 0 ? (
        <ul className="mt-4 grid gap-2">
          {r.collections.map(c => (
            <li key={c.id} className={`rounded-md border p-3 text-sm ${c.status === "reversed" ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap justify-between gap-2"><strong>{inr(c.amount)} · {c.mode === "cash" ? "Cash" : "Cheque"}</strong><span>{c.collected_on}</span></div>
               <p className="mt-1">{statusLabel[c.status] ?? c.status}</p>
               <p className="[overflow-wrap:anywhere]">Purpose: {r.category}</p>
              {c.reference ? <p className="[overflow-wrap:anywhere]">Ref: {c.reference}</p> : null}
              {c.notes ? <p className="text-muted-foreground [overflow-wrap:anywhere]">{c.notes}</p> : null}
              {c.reversal_reason ? <p className="text-muted-foreground">Reversal: {c.reversal_reason}</p> : null}
              <p className="text-xs text-muted-foreground">Recorded by {c.recorded_by_email ?? "admin"}</p>
              {c.status !== "reversed" ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {c.status === "pending" ? <Button size="sm" className="min-h-11" disabled={action.isPending} onClick={() => verify(c)}>Verify received</Button> : null}
                  <Button size="sm" variant="outline" className="min-h-11" disabled={action.isPending} onClick={() => reverse(c)}>Reverse</Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-sm text-muted-foreground">No collections recorded.</p>}
      {open ? (
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
           <p className="text-sm sm:col-span-2 [overflow-wrap:anywhere]">Purpose (linked interest): <strong>{r.category}</strong></p>
          <label className="grid gap-1 text-sm">Amount received (₹)<input name="amount" type="number" min="0.01" step="0.01" required inputMode="decimal" className={field} /></label>
          <label className="grid gap-1 text-sm">Collection date<input name="collectedOn" type="date" required max={new Date().toISOString().slice(0, 10)} className={field} /></label>
          <label className="grid gap-1 text-sm">Mode<select name="mode" defaultValue={r.preferred_method === "cheque" ? "cheque" : "cash"} className={field}><option value="cash">Cash</option><option value="cheque">Cheque</option></select></label>
          <label className="grid gap-1 text-sm">Cheque / reference no. (optional)<input name="reference" maxLength={100} className={field} /></label>
          <label className="grid gap-1 text-sm sm:col-span-2">Notes (optional)<textarea name="notes" maxLength={500} rows={2} className={`${field} py-2`} /></label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button type="submit" className="min-h-12" disabled={add.isPending}>{add.isPending ? "Saving…" : "Record collection"}</Button>
            <Button type="button" variant="outline" className="min-h-12" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      ) : <Button variant="outline" className="mt-4 min-h-12" onClick={() => { setMsg(null); setOpen(true); }}>Add collection</Button>}
      {msg ? <p role={msg.ok ? "status" : "alert"} className={`mt-2 text-sm ${msg.ok ? "" : "text-destructive"}`}>{msg.text}</p> : null}
    </article>
  );
}

export function OfflineCollections({ interests, summary }: { interests: Interest[]; summary: Sum }) {
  return (
    <div className="min-w-0">
      <p role="note" className="mt-4 rounded-md border p-3 text-sm leading-relaxed">Record actual cash/cheque received against an interest. Only verified collections count as offline received; they are kept separate from online PayU totals. This is an internal record, not a donation receipt or tax certificate.</p>
      <div className="mt-4 rounded-lg border p-4"><p className="mb-2 text-sm font-medium">All offline interests</p><Figures s={summary} /></div>
      <div className="mt-4 grid min-w-0 gap-4">
        {interests.length === 0 ? <p className="py-4 text-muted-foreground">No interests yet.</p> : interests.map(r => <InterestCollections key={r.id} r={r} />)}
      </div>
    </div>
  );
}
