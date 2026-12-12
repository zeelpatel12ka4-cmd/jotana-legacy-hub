import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listAlumniRegistrations } from "@/lib/alumni.functions";
import { alumniCsv, FIRST_YEAR, LAST_YEAR } from "@/lib/alumni.schema";

export function AdminAlumni() {
  const search = useSearch({ from: "/_authenticated/admin" });
  const navigate = useNavigate({ from: "/admin" });
  const load = useServerFn(listAlumniRegistrations);
  const page = Math.max(1, Math.floor(search.alumniPage ?? 1));
  const year = Number(search.alumniYear);
  const input = { search: search.alumniSearch ?? "", page, ...(year >= FIRST_YEAR && year <= LAST_YEAR ? { year } : {}) };
  const q = useQuery({ queryKey: ["admin-alumni", input], queryFn: () => load({ data: input }) });
  const rows = q.data?.rows ?? [];
  const csv = () => {
    const url = URL.createObjectURL(new Blob([alumniCsv(rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "amrut-mahotsav-registrations.csv";
    document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  return <section className="mt-4 min-w-0 space-y-4" aria-label="Alumni Registrations">
    <h2 className="text-xl font-bold">Alumni Registrations – પૂર્વ વિદ્યાર્થી નોંધણી</h2>
    <div className="flex flex-wrap gap-3">
      <Input aria-label="Search name / village / mobile" placeholder="Search name / village / mobile" className="max-w-sm" value={input.search} onChange={e => navigate({ to: ".", replace: true, search: prev => { const { alumniSearch, alumniPage, ...rest } = prev; return { ...rest, ...(e.target.value ? { alumniSearch: e.target.value } : {}) }; } })} />
      <select aria-label="Study year" className="min-h-10 rounded-md border bg-background px-3" value={search.alumniYear ?? ""} onChange={e => navigate({ to: ".", search: prev => { const { alumniYear, alumniPage, ...rest } = prev; return { ...rest, ...(e.target.value ? { alumniYear: e.target.value } : {}) }; } })}>
        <option value="">All study years</option>{Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => LAST_YEAR - i).map(y => <option key={y}>{y}</option>)}
      </select>
      <Button variant="outline" disabled={!rows.length} onClick={csv}>Export current page CSV</Button>
    </div>
    {q.isLoading ? <p>Loading registrations…</p> : q.isError ? <div role="alert"><p>Registrations could not be loaded. This draft’s registration storage requires the unapplied alumni migration.</p><Button variant="outline" onClick={() => q.refetch()}>Retry</Button></div> : <>
      <p>{q.data?.total ?? 0} matching registrations · up to 100 per page</p>
      {!rows.length ? <p>No matching registrations.</p> : <div className="grid gap-3 md:grid-cols-2">{rows.map(row => <article key={row.id} className="min-w-0 rounded-lg border p-4 [overflow-wrap:anywhere]">
        <h3 className="font-bold">{row.full_name}</h3><p>{row.village} · {row.mobile}</p><p>Study years: {row.study_from}–{row.study_to}</p>
        <p>{row.email || "—"}</p><p>{row.current_address || "—"}</p><p className="text-sm text-muted-foreground">Registered: {new Date(row.created_at).toLocaleString("en-IN")}</p>
      </article>)}</div>}
      <div className="flex gap-3"><Button variant="outline" disabled={page <= 1} onClick={() => navigate({ to: ".", search: prev => ({ ...prev, alumniPage: page - 1 }) })}>Previous</Button><Button variant="outline" disabled={page * 100 >= (q.data?.total ?? 0)} onClick={() => navigate({ to: ".", search: prev => ({ ...prev, alumniPage: page + 1 }) })}>Next</Button></div>
    </>}
  </section>;
}
