import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { FOLLOW_UP_STATUSES } from "@/lib/admin-donations";
import { claimInitialAdmin, getAdminDashboard, updateInterestStatus } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [
    { title: "Donation records | SJKM committee" }, { name: "description", content: "Committee view of donation records." },
    { property: "og:title", content: "Donation records | SJKM" }, { property: "og:description", content: "Committee only." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminPage,
});

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const date = (s: string | null) => (s ? new Date(s).toLocaleString("en-IN") : "—");

function AdminPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const claim = useServerFn(claimInitialAdmin);
  const load = useServerFn(getAdminDashboard);
  const setStatus = useServerFn(updateInterestStatus);
  const access = useQuery({ queryKey: ["admin-access"], queryFn: () => claim() });
  const dash = useQuery({ queryKey: ["admin-dashboard"], queryFn: () => load(), enabled: access.data?.isAdmin === true });
  const mut = useMutation({ mutationFn: (v: { id: string; status: (typeof FOLLOW_UP_STATUSES)[number] }) => setStatus({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-dashboard"] }) });

  async function signOut() {
    await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); navigate({ to: "/auth", replace: true });
  }
  useEffect(() => { if (access.isError) navigate({ to: "/auth", replace: true }); }, [access.isError, navigate]);

  const shell = (body: React.ReactNode) => (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Donation records</h1>
          <Button variant="outline" className="min-h-11" onClick={signOut}>Sign out</Button></div>
        {body}
      </div>
    </main>
  );
  if (access.isLoading) return shell(<p className="mt-8">Checking access…</p>);
  if (!access.data?.isAdmin) return shell(<p role="alert" className="mt-8 rounded-md border border-destructive p-4 text-destructive">This account is not authorised to view donation records.</p>);
  if (dash.isLoading) return shell(<p className="mt-8">Loading…</p>);
  if (dash.isError || !dash.data) return shell(<p role="alert" className="mt-8 text-destructive">Records could not be loaded.</p>);
  const d = dash.data;

  return shell(<>
    <p className="mt-3 inline-block rounded-md border border-destructive px-3 py-1 text-xs font-bold text-destructive">PayU is in TEST MODE — test payments are not real money</p>
    <Tabs defaultValue="online" className="mt-6">
      <TabsList className="h-auto flex-wrap"><TabsTrigger value="online" className="min-h-11">Verified online donations</TabsTrigger><TabsTrigger value="offline" className="min-h-11">Cash/Cheque interests (not received)</TabsTrigger></TabsList>
      <TabsContent value="online">
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">Received (verified, live mode)</p><p className="text-2xl font-bold">{inr(d.onlineSummary.receivedTotal)}</p><p className="text-xs">{d.onlineSummary.receivedCount} payments</p></div>
          <div className="rounded-lg border border-dashed p-4"><p className="text-sm text-muted-foreground">Test Mode successes — not real money</p><p className="text-2xl font-bold">{inr(d.onlineSummary.testSuccessTotal)}</p><p className="text-xs">{d.onlineSummary.testSuccessCount} test payments</p></div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Only payments PayU marked success and our server verified by hash are listed. Pending and failed attempts are excluded.</p>
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-b">{["Verified", "Donor", "Contact", "Category", "Amount", "Mode", "PayU ID / Txn"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>{d.online.length === 0 ? <tr><td colSpan={7} className="p-4 text-muted-foreground">No verified online donations yet.</td></tr> : d.online.map(r => (
            <tr key={r.txnid} className="border-b align-top"><td className="p-2">{date(r.verified_at)}</td><td className="p-2">{r.donor_name}</td><td className="p-2">{r.donor_phone}<br />{r.donor_email}</td><td className="p-2">{r.category}</td>
              <td className="p-2 font-bold">{inr(r.amount)}</td><td className="p-2">{r.mode === "live" ? "Live" : "TEST"}</td><td className="p-2 break-all">{r.payu_mihpayid ?? "—"}<br />{r.txnid}</td></tr>))}</tbody></table></div>
      </TabsContent>
      <TabsContent value="offline">
        <p role="note" className="mt-4 rounded-md border border-destructive p-3 text-sm font-bold text-destructive">Interest only — not money received. These expected amounts are never included in received totals and are not receipts.</p>
        <div className="mt-4 rounded-lg border border-dashed p-4"><p className="text-sm text-muted-foreground">Expected (pledged interest, not received)</p><p className="text-2xl font-bold">{inr(d.interestSummary.expectedTotal)}</p><p className="text-xs">{d.interestSummary.count} interests</p></div>
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead><tr className="border-b">{["Submitted", "Donor", "Contact", "Category", "Expected amount", "Method", "City / message", "Follow-up"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>{d.interests.length === 0 ? <tr><td colSpan={8} className="p-4 text-muted-foreground">No interests yet.</td></tr> : d.interests.map(r => (
            <tr key={r.id} className="border-b align-top"><td className="p-2">{date(r.created_at)}</td><td className="p-2">{r.donor_name}</td><td className="p-2">{r.donor_phone}<br />{r.donor_email ?? ""}</td><td className="p-2">{r.category}</td>
              <td className="p-2">{inr(r.expected_amount)} <span className="text-xs text-muted-foreground">(expected)</span></td><td className="p-2">{r.preferred_method === "cash" ? "Cash" : "Cheque"}</td><td className="p-2">{r.city ?? ""}{r.message ? <><br /><span className="text-muted-foreground">{r.message}</span></> : null}</td>
              <td className="p-2"><select aria-label={`Follow-up status for ${r.donor_name}`} value={r.follow_up_status} disabled={mut.isPending}
                onChange={e => mut.mutate({ id: r.id, status: e.target.value as (typeof FOLLOW_UP_STATUSES)[number] })} className="min-h-11 rounded-md border border-input bg-background px-2">
                {FOLLOW_UP_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></td></tr>))}</tbody></table></div>
        {mut.isError ? <p role="alert" className="mt-2 text-sm text-destructive">Status could not be updated.</p> : null}
      </TabsContent>
    </Tabs>
  </>);
}
