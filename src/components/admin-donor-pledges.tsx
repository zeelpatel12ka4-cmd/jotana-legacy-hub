import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { listDonorPledges, updateDonorPledge } from "@/lib/donor-pledge.functions";
import { formatLeaderboardInr } from "@/lib/leaderboard";

type Pledge = Awaited<ReturnType<typeof listDonorPledges>>[number];
const statuses = [["new", "નવું"], ["contacted", "સંપર્ક થયો"], ["closed", "બંધ"]] as const;

export function AdminDonorPledges() {
  const list = useServerFn(listDonorPledges);
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-donor-pledges"], queryFn: () => list() });
  return (
    <section className="mt-10 grid gap-4" aria-labelledby="pledges-title">
      <h2 id="pledges-title" className="text-xl font-bold">Donor pledges – દાનના સંકલ્પ (not payments)</h2>
      <p className="text-sm text-muted-foreground">Pledges are never counted in totals and never published automatically. After funds are actually received and recorded, add the donor above using “Add donor”. Approval is allowed only when the donor consented.</p>
      {isLoading ? <p>Loading…</p> : error ? <p className="text-destructive">Pledges could not be loaded.</p>
        : !data?.length ? <p className="text-muted-foreground">No pledges yet – હજુ કોઈ સંકલ્પ નથી.</p>
        : data.map(p => <PledgeCard key={p.id} p={p} />)}
    </section>
  );
}

function PledgeCard({ p }: { p: Pledge }) {
  const qc = useQueryClient();
  const update = useServerFn(updateDonorPledge);
  const [status, setStatus] = useState(p.status as "new" | "contacted" | "closed");
  const [approved, setApproved] = useState(p.admin_publish_approved);
  const [note, setNote] = useState(p.admin_note ?? "");
  const m = useMutation({
    mutationFn: () => update({ data: { id: p.id, status, adminPublishApproved: approved, adminNote: note } }),
    onSuccess: () => { toast.success("Saved"); void qc.invalidateQueries({ queryKey: ["admin-donor-pledges"] }); },
    onError: e => toast.error(e instanceof Error ? e.message : "Could not save"),
  });
  return (
    <article className="grid gap-3 rounded-lg border bg-card p-4 text-sm">
      <div className="grid gap-1">
        <strong className="text-base">{p.donor_name}</strong>
        <span>{p.address}</span>
        <span>{p.mobile}{p.email ? ` • ${p.email}` : ""}</span>
        <span>Pledge: {p.pledged_amount === null ? "—" : formatLeaderboardInr(p.pledged_amount)} • {new Date(p.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
        {p.message ? <span className="whitespace-pre-wrap text-muted-foreground">{p.message}</span> : null}
        <span className={p.publish_consent ? "font-bold text-green-700" : "font-bold text-destructive"}>Donor consent to publish: {p.publish_consent ? "Yes" : "No"}</span>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2">Status
          <select value={status} onChange={e => setStatus(e.target.value as typeof status)} className="min-h-10 rounded-md border bg-background px-2">
            {statuses.map(([v, l]) => <option key={v} value={v}>{l} ({v})</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={approved} disabled={!p.publish_consent} onChange={e => setApproved(e.target.checked)} className="h-5 w-5" />Admin approves publication (after funds recorded)</label>
      </div>
      <Textarea value={note} onChange={e => setNote(e.target.value)} maxLength={1000} rows={2} placeholder="Private admin note" aria-label="Private admin note" />
      <Button onClick={() => m.mutate()} disabled={m.isPending} className="min-h-11 justify-self-start">{m.isPending ? "Saving…" : "Save"}</Button>
    </article>
  );
}
