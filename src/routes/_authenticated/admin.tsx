import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { ReceiptButton } from "@/components/donation-receipt";
import { PayuRecheckButton } from "@/components/payu-recheck";
import { canRecheckPayu } from "@/lib/payu-verification";
import { AdminSupportTickets, OfflineDonationForm } from "@/components/admin-support-tickets";
import { OfflineCollections } from "@/components/offline-collections";
import { AdminAlumni } from "@/components/admin-alumni";
import { AdminAlumniRegistrations } from "@/components/admin-alumni-registrations";
import { AdminLeaderboard } from "@/components/admin-leaderboard";
import { FOLLOW_UP_STATUSES, isOfflineAdminRecord, summarizeCollections, summarizeInterests, summarizeOnline } from "@/lib/admin-donations";
import { donationPurposes } from "@/lib/event-content";
import { claimInitialAdmin, getAdminDashboard, updateInterestStatus } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (search: Record<string, unknown>): { alumniSearch?: string; alumniYear?: string; alumniPage?: number } => ({
    ...(typeof search["alumniSearch"] === "string" ? { alumniSearch: search["alumniSearch"] } : {}),
    ...(typeof search["alumniYear"] === "string" ? { alumniYear: search["alumniYear"] } : {}),
    ...(typeof search["alumniPage"] === "number" && Number.isFinite(search["alumniPage"]) ? { alumniPage: search["alumniPage"] } : {}),
  }),
  head: () => ({ meta: [
    { title: "Donation records | SJKM committee" }, { name: "description", content: "Committee view of donation records." },
    { property: "og:title", content: "Donation records | SJKM" }, { property: "og:description", content: "Committee only." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminPage,
});

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const date = (s: string | null) => (s ? new Date(s).toLocaleString("en-IN") : "—");

function RecordField({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="min-w-0"><dt className="text-sm font-medium text-muted-foreground">{label}</dt><dd className="mt-1 min-w-0 whitespace-pre-wrap text-base leading-relaxed [overflow-wrap:anywhere]">{children}</dd></div>;
}

function AdminPage() {
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState("");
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
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:py-8">
      <div className="mx-auto min-w-0 max-w-6xl">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:justify-between"><h1 className="min-w-0 text-xl font-bold sm:text-2xl">Donation records</h1>
          <Button variant="outline" className="min-h-12 shrink-0" onClick={signOut}>Sign out</Button></div>
        {body}
      </div>
    </main>
  );
  if (access.isLoading) return shell(<p className="mt-8">Checking access…</p>);
  if (!access.data?.isAdmin) return shell(<p role="alert" className="mt-8 rounded-md border border-destructive p-4 text-destructive">This account is not authorised to view donation records.</p>);
  if (dash.isLoading) return shell(<p className="mt-8">Loading…</p>);
  if (dash.isError || !dash.data) return shell(<p role="alert" className="mt-8 text-destructive">Records could not be loaded.</p>);
  const allOnline = dash.data.online.filter(r => !purpose || r.category === purpose);
  // Admin-recorded offline money (cash/cheque/bank/UPI outside PayU) is offline collection, never online.
  const online = allOnline.filter(r => !isOfflineAdminRecord(r));
  const offlineAdmin = allOnline.filter(isOfflineAdminRecord);
  const offlineAdminSummary = summarizeOnline(offlineAdmin);
  const interests = dash.data.interests.filter(r => !purpose || r.category === purpose);
  const offlineSummary = summarizeCollections(interests.reduce((t, r) => t + r.expected_amount, 0), interests.flatMap(r => r.collections));
  offlineSummary.outstanding = interests.reduce((t, r) => t + r.collection.outstanding, 0);
  offlineSummary.excess = interests.reduce((t, r) => t + r.collection.excess, 0);
  const d = { ...dash.data, online, interests, onlineSummary: summarizeOnline(online), interestSummary: summarizeInterests(interests), offlineSummary };
  const purposes = [...donationPurposes, ...new Set([...dash.data.online, ...dash.data.interests].map(r => r.category).filter(c => !donationPurposes.some(p => p === c)))];
  const statusControl = (r: (typeof d.interests)[number]) => (
    <select aria-label={`Follow-up status for ${r.donor_name}`} value={r.follow_up_status} disabled={mut.isPending}
      onChange={e => mut.mutate({ id: r.id, status: e.target.value as (typeof FOLLOW_UP_STATUSES)[number] })}
      className="min-h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 lg:w-auto">
      {FOLLOW_UP_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
    </select>
  );

  const recordList = (rows: typeof d.online) => (<>
        <div className="mt-4 grid min-w-0 gap-4 lg:hidden">
          {rows.length === 0 ? <p className="py-4 text-muted-foreground">No records yet.</p> : rows.map(r => (
            <article key={r.txnid} aria-label={`Online donation from ${r.donor_name}`} className="min-w-0 rounded-lg border bg-card p-4 text-card-foreground">
              <dl className="grid min-w-0 gap-4">
                <RecordField label="Verification date">{date(r.verified_at)}</RecordField>
                <RecordField label="Donor">{r.donor_name}</RecordField>
                <RecordField label="Contact">{r.donor_phone}<br />{r.donor_email}</RecordField>
                 <RecordField label="Purpose">{r.category}</RecordField>
                 <RecordField label="Transaction status">{r.status}{r.mode === "test" ? " — TEST, not received funds" : ""}</RecordField>
                <RecordField label="Amount"><strong>{inr(r.amount)}</strong></RecordField>
                <RecordField label="Mode">{r.mode === "live" ? "Live" : "TEST — not real money"}{r.verification_source === "manual_admin" ? " · Manual (admin-verified)" : ""}{r.verification_source === "offline_admin" ? ` · Offline (admin-recorded)${r.offline_payment_method ? ` · ${r.offline_payment_method}` : ""}` : ""}</RecordField>
                <RecordField label="PayU ID">{r.payu_mihpayid ?? "—"}</RecordField>
                <RecordField label="Transaction ID">{r.txnid}</RecordField>
              </dl>
              {r.status === "success" && r.verified_at ? <div className="mt-3"><ReceiptButton txnid={r.txnid} receiptNumber={r.receipt_number} /></div> : null}
              {canRecheckPayu(r) ? <div className="mt-3"><PayuRecheckButton txnid={r.txnid} /></div> : null}
            </article>
          ))}
        </div>
         <div className="mt-4 hidden min-w-0 overflow-x-auto lg:block"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-b">{["Verified / status", "Donor", "Contact", "Purpose", "Amount", "Mode", "PayU ID / Txn", "Receipt"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>{rows.length === 0 ? <tr><td colSpan={8} className="p-4 text-muted-foreground">No records yet.</td></tr> : rows.map(r => (
             <tr key={r.txnid} className="border-b align-top"><td className="p-2">{date(r.verified_at)}<br />{r.status}</td><td className="p-2">{r.donor_name}</td><td className="p-2">{r.donor_phone}<br />{r.donor_email}</td><td className="p-2">{r.category}</td>
              <td className="p-2 font-bold">{inr(r.amount)}</td><td className="p-2">{r.mode === "live" ? "Live" : "TEST"}{r.verification_source === "manual_admin" ? <><br />Manual (admin-verified)</> : null}{r.verification_source === "offline_admin" ? <><br />Offline (admin-recorded){r.offline_payment_method ? ` · ${r.offline_payment_method}` : ""}</> : null}</td><td className="p-2 break-all">{r.payu_mihpayid ?? "—"}<br />{r.txnid}</td><td className="p-2">{r.status === "success" && r.verified_at ? <ReceiptButton txnid={r.txnid} receiptNumber={r.receipt_number} /> : canRecheckPayu(r) ? <PayuRecheckButton txnid={r.txnid} /> : "—"}</td></tr>))}</tbody></table></div>
  </>);

  return shell(<>
    <label className="mt-4 grid gap-2 text-sm font-medium">Purpose filter
      <select value={purpose} onChange={e => setPurpose(e.target.value)} className="min-h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm sm:max-w-md">
        <option value="">All purposes (including historical categories)</option>{purposes.map(p => <option key={p} value={p}>{p}</option>)}
      </select>
    </label>
    <Tabs defaultValue="online" className="mt-6 min-w-0">
      <TabsList className="grid h-auto w-full grid-cols-1 gap-1 sm:grid-cols-3 xl:grid-cols-6"><TabsTrigger value="online" className="min-h-12 min-w-0 whitespace-normal text-center leading-relaxed">Online records</TabsTrigger><TabsTrigger value="offline" className="min-h-12 min-w-0 whitespace-normal text-center leading-relaxed">Cash/Cheque interests (not received)</TabsTrigger><TabsTrigger value="collections" className="min-h-12 min-w-0 whitespace-normal text-center leading-relaxed">Offline collections</TabsTrigger><TabsTrigger value="tickets" className="min-h-12 min-w-0 whitespace-normal text-center leading-relaxed">Donation Support Tickets</TabsTrigger><TabsTrigger value="posters" className="min-h-12 min-w-0 whitespace-normal text-center leading-relaxed">Poster registrations</TabsTrigger><TabsTrigger value="leaderboard" className="min-h-12 min-w-0 whitespace-normal text-center leading-relaxed">Donation Leaderboard</TabsTrigger></TabsList>
      <TabsContent value="online" className="min-w-0">
        <details className="mt-4 rounded-lg border p-3"><summary className="min-h-11 cursor-pointer py-2 font-bold">Create Offline Donation Receipt – ઓફલાઇન સહયોગ રસીદ બનાવો</summary><div className="mt-3"><OfflineDonationForm /></div></details>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">Received (verified, live mode)</p><p className="text-2xl font-bold">{inr(d.onlineSummary.receivedTotal)}</p><p className="text-xs">{d.onlineSummary.receivedCount} payments</p></div>
          <div className="rounded-lg border border-dashed p-4"><p className="text-sm text-muted-foreground">Test Mode successes — not real money</p><p className="text-2xl font-bold">{inr(d.onlineSummary.testSuccessTotal)}</p><p className="text-xs">{d.onlineSummary.testSuccessCount} test payments</p></div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">All online attempts are listed. Only verified live successes count as real received funds. TEST records, including successful tests, are never real donations. Totals cover the displayed records (latest 500 online / interests and 2,000 collections), with the selected purpose filter.</p>
        {recordList(d.online)}
      </TabsContent>
      <TabsContent value="offline" className="min-w-0">
        <p role="note" className="mt-4 rounded-md border border-destructive p-3 text-sm font-bold text-destructive">Interest only — not money received. These expected amounts are never included in received totals and are not receipts.</p>
        <div className="mt-4 rounded-lg border border-dashed p-4"><p className="text-sm text-muted-foreground">Expected (pledged interest, not received)</p><p className="text-2xl font-bold">{inr(d.interestSummary.expectedTotal)}</p><p className="text-xs">{d.interestSummary.count} interests</p></div>
        <div className="mt-4 grid min-w-0 gap-4 lg:hidden">
          {d.interests.length === 0 ? <p className="py-4 text-muted-foreground">No interests yet.</p> : d.interests.map(r => (
            <article key={r.id} aria-label={`Cash or cheque interest from ${r.donor_name}`} className="min-w-0 rounded-lg border bg-card p-4 text-card-foreground">
              <dl className="grid min-w-0 gap-4">
                <RecordField label="Submitted">{date(r.created_at)}</RecordField>
                <RecordField label="Donor">{r.donor_name}</RecordField>
                <RecordField label="Contact">{r.donor_phone}<br />{r.donor_email || "—"}</RecordField>
                 <RecordField label="Purpose">{r.category}</RecordField>
                <RecordField label="Expected amount"><strong>{inr(r.expected_amount)}</strong> <span className="text-sm text-muted-foreground">(not received)</span></RecordField>
                <RecordField label="Method">{r.preferred_method === "cash" ? "Cash" : "Cheque"}</RecordField>
                <RecordField label="City">{r.city || "—"}</RecordField>
                <RecordField label="Message">{r.message || "—"}</RecordField>
                <RecordField label="Follow-up status">{statusControl(r)}</RecordField>
              </dl>
            </article>
          ))}
        </div>
         <div className="mt-4 hidden min-w-0 overflow-x-auto lg:block"><table className="w-full min-w-[820px] text-left text-sm"><thead><tr className="border-b">{["Submitted", "Donor", "Contact", "Purpose", "Expected amount", "Method", "City / message", "Follow-up"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>{d.interests.length === 0 ? <tr><td colSpan={8} className="p-4 text-muted-foreground">No interests yet.</td></tr> : d.interests.map(r => (
            <tr key={r.id} className="border-b align-top"><td className="p-2">{date(r.created_at)}</td><td className="p-2">{r.donor_name}</td><td className="p-2">{r.donor_phone}<br />{r.donor_email ?? ""}</td><td className="p-2">{r.category}</td>
              <td className="p-2">{inr(r.expected_amount)} <span className="text-xs text-muted-foreground">(expected)</span></td><td className="p-2">{r.preferred_method === "cash" ? "Cash" : "Cheque"}</td><td className="p-2">{r.city ?? ""}{r.message ? <><br /><span className="text-muted-foreground">{r.message}</span></> : null}</td>
              <td className="p-2">{statusControl(r)}</td></tr>))}</tbody></table></div>
        {mut.isError ? <p role="alert" className="mt-2 text-sm text-destructive">Status could not be updated.</p> : null}
      </TabsContent>
      <TabsContent value="collections" className="min-w-0">
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">Offline received — admin-created receipts</p><p className="text-2xl font-bold">{inr(offlineAdminSummary.receivedTotal)}</p><p className="text-xs">{offlineAdminSummary.receivedCount} records</p></div>
          <div className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">Overall received (online + admin offline receipts + verified collections)</p><p className="text-2xl font-bold">{inr(d.onlineSummary.receivedTotal + offlineAdminSummary.receivedTotal + d.offlineSummary.received)}</p></div>
        </div>
        <h2 className="mt-6 text-lg font-bold">Offline donation receipts (admin-created)</h2>
        {recordList(offlineAdmin)}
        <OfflineCollections interests={d.interests} summary={d.offlineSummary} /></TabsContent>
      <TabsContent value="tickets" className="min-w-0"><AdminSupportTickets /></TabsContent>
      <TabsContent value="posters" className="min-w-0"><AdminAlumniRegistrations /><details className="mt-6"><summary>Study-year filters and paginated CSV</summary><AdminAlumni /></details></TabsContent>
      <TabsContent value="leaderboard" className="min-w-0"><AdminLeaderboard /></TabsContent>
    </Tabs>
  </>);
}
