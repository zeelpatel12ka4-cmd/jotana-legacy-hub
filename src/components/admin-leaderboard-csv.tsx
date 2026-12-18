import { useState, type ChangeEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, FileUp, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { importLeaderboardDonors, listLeaderboardDonors } from "@/lib/leaderboard.functions";
import {
  analyzeImportRows, csvToImportRows, leaderboardExportCsv, leaderboardTemplateCsv, skippedRowsCsv, summarizeImport,
  type AnalyzedRow, type ImportRow, type LeaderboardExportStatus,
} from "@/lib/leaderboard-csv";

function downloadCsv(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const statusLabel: Record<AnalyzedRow["status"], string> = {
  ready: "Ready – તૈયાર", duplicate: "Duplicate – પુનરાવર્તિત", review: "Review – તપાસો", invalid: "Invalid – અમાન્ય",
};

export function AdminLeaderboardCsv() {
  const qc = useQueryClient();
  const list = useServerFn(listLeaderboardDonors);
  const importFn = useServerFn(importLeaderboardDonors);
  const [rawRows, setRawRows] = useState<ImportRow[] | null>(null);
  const [analyzed, setAnalyzed] = useState<AnalyzedRow[]>([]);
  const [confirmed, setConfirmed] = useState<Set<number>>(new Set());
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [exportStatus, setExportStatus] = useState<LeaderboardExportStatus>("all");
  const [result, setResult] = useState<{ inserted: number; skipped: Parameters<typeof skippedRowsCsv>[0] } | null>(null);

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    setError(""); setResult(null); setRawRows(null); setAnalyzed([]); setConfirmed(new Set());
    if (!file) return;
    try {
      const rows = csvToImportRows(await file.text());
      const existing = await list();
      setRawRows(rows);
      setAnalyzed(analyzeImportRows(rows, existing));
    } catch (e) {
      setError(e instanceof Error ? e.message : "CSV could not be read – CSV વાંચી શકાઈ નહીં");
    }
  }

  async function onExport() {
    setBusy(true); setError("");
    try {
      downloadCsv(`leaderboard-${new Date().toISOString().slice(0, 10)}.csv`, leaderboardExportCsv(await list(), exportStatus));
    } catch { setError("Export failed – નિકાસ નિષ્ફળ"); } finally { setBusy(false); }
  }

  const summary = summarizeImport(analyzed, confirmed);

  async function onImport() {
    if (!rawRows || summary.toImport === 0) return;
    if (!window.confirm(`Add ${summary.toImport} NEW donor(s) to the leaderboard? Existing donors are never changed. – ${summary.toImport} નવા દાતા ઉમેરશો?`)) return;
    setBusy(true); setError("");
    try {
      const res = await importFn({ data: { rows: rawRows, confirmedNewRows: [...confirmed], expectedNewCount: summary.toImport } });
      setResult(res); setRawRows(null); setAnalyzed([]); setConfirmed(new Set());
      void qc.invalidateQueries({ queryKey: ["admin-leaderboard"] });
      void qc.invalidateQueries({ queryKey: ["public-leaderboard"] });
      toast.success(`${res.inserted} new donor(s) imported – ${res.inserted} નવા દાતા ઉમેરાયા`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import failed; nothing was imported – કંઈ આયાત થયું નથી");
    } finally { setBusy(false); }
  }

  const skippedPreview = analyzed.filter(r => r.status !== "ready" && !(r.status === "review" && confirmed.has(r.rowNumber)));

  return (
    <details className="mt-4 rounded-lg border bg-card p-4">
      <summary className="min-h-11 cursor-pointer py-2 font-bold">CSV import / export – CSV આયાત / નિકાસ</summary>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Import adds NEW donors only. Existing donors (same mobile) are skipped and never updated; use Edit Amount for corrections. Same-name rows need your review. – આયાત ફક્ત નવા દાતા ઉમેરે છે; હાલના દાતા ક્યારેય બદલાતા નથી.</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">The original 4-column CSV remains valid and defaults to Pending. Extended values: Donation Received Status = pending or received; Received Through = online, offline or cheque; Date Received = YYYY-MM-DD. Pending rows must leave method/date blank. These tracking columns are admin-only.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="min-h-11" onClick={() => downloadCsv("leaderboard-template.csv", leaderboardTemplateCsv())}><Download />Download CSV Template – ટેમ્પલેટ</Button>
        <Button type="button" variant="outline" className="min-h-11" asChild><label className="cursor-pointer"><FileUp />Import CSV – CSV આયાત<input type="file" accept=".csv,text/csv" className="sr-only" onChange={onFile} disabled={busy} /></label></Button>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm font-medium" htmlFor="leaderboard-export-status">Export status</label>
          <select id="leaderboard-export-status" className="min-h-11 rounded-md border bg-background px-3 text-sm" value={exportStatus} disabled={busy} onChange={e => {
            const value = e.target.value;
            if (value === "all" || value === "pending" || value === "received") setExportStatus(value);
          }}>
            <option value="all">All Donors</option>
            <option value="pending">Pending Donations</option>
            <option value="received">Received Donations</option>
          </select>
          <Button type="button" variant="outline" className="min-h-11" onClick={onExport} disabled={busy}><Upload />Export CSV – CSV નિકાસ</Button>
        </div>
      </div>
      {error ? <p role="alert" className="mt-3 text-sm text-destructive">{error}</p> : null}
      {result ? (
        <div role="status" className="mt-3 rounded-md border p-3 text-sm">
          <p className="font-semibold">{result.inserted} new donor(s) added; {result.skipped.length} row(s) skipped – {result.inserted} ઉમેરાયા, {result.skipped.length} છોડ્યા</p>
          {result.skipped.length ? <Button type="button" variant="link" className="min-h-11 px-0" onClick={() => downloadCsv("leaderboard-skipped-rows.csv", skippedRowsCsv(result.skipped))}>Download skipped rows CSV – છોડેલી પંક્તિઓ</Button> : null}
        </div>
      ) : null}
      {analyzed.length ? (
        <div className="mt-4 min-w-0">
          <p className="text-sm">Total {summary.total} · Ready {summary.ready} · Duplicate/skipped {summary.duplicate} · Possible duplicate/review {summary.review} · Invalid {summary.invalid}</p>
          <div className="mt-2 max-h-96 overflow-auto rounded-md border">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="sticky top-0 bg-surface-warm"><tr><th className="p-2">Row</th><th className="p-2">Name</th><th className="p-2">Address</th><th className="p-2">Mobile</th><th className="p-2">Amount</th><th className="p-2">Received?</th><th className="p-2">Through</th><th className="p-2">Date received</th><th className="p-2">Status</th></tr></thead>
              <tbody>
                {analyzed.map(r => (
                  <tr key={r.rowNumber} className="border-t align-top">
                    <td className="p-2">{r.rowNumber}</td><td className="p-2 break-words">{r.donorName}</td><td className="p-2 break-words">{r.address}</td><td className="p-2">{r.mobile}</td><td className="p-2">{r.amount}</td>
                    <td className="p-2">{r.donationReceivedStatus}</td><td className="p-2">{r.receivedThrough || "—"}</td><td className="p-2">{r.receivedOn || "—"}</td>
                    <td className="p-2"><span className="font-semibold">{statusLabel[r.status]}</span><br /><span className="text-muted-foreground">{r.reason}</span>
                      {r.status === "review" ? <label className="mt-1 flex min-h-11 items-center gap-2"><input type="checkbox" checked={confirmed.has(r.rowNumber)} onChange={e => setConfirmed(prev => { const next = new Set(prev); if (e.target.checked) next.add(r.rowNumber); else next.delete(r.rowNumber); return next; })} />Import as new donor – નવા દાતા તરીકે ઉમેરો</label> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" className="min-h-12" disabled={busy || summary.toImport === 0} onClick={onImport}>{busy ? "Importing… – આયાત થઈ રહી છે…" : `Add ${summary.toImport} new donor(s) – ${summary.toImport} નવા દાતા ઉમેરો`}</Button>
            {skippedPreview.length ? <Button type="button" variant="outline" className="min-h-12" onClick={() => downloadCsv("leaderboard-skipped-rows.csv", skippedRowsCsv(skippedPreview))}>Download skipped/rejected rows</Button> : null}
          </div>
        </div>
      ) : null}
    </details>
  );
}
