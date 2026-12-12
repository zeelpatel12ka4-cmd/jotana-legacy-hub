import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteAlumniRegistration, listAlumniRegistrations } from "@/lib/alumni.functions";

const csvCell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function AdminAlumniRegistrations() {
  const list = useServerFn(listAlumniRegistrations);
  const del = useServerFn(deleteAlumniRegistration);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["alumni-registrations"], queryFn: () => list() });
  const remove = useMutation({ mutationFn: (id: string) => del({ data: { id } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["alumni-registrations"] }) });
  const [search, setSearch] = useState("");
  const rows = useMemo(() => {
    const s = search.trim().toLowerCase();
    const all = q.data?.rows ?? [];
    return s ? all.filter((r) => [r.full_name, r.village, r.mobile, r.email ?? ""].some((v) => v.toLowerCase().includes(s))) : all;
  }, [q.data, search]);

  const exportCsv = () => {
    const head = ["Full name", "Village", "Mobile", "From", "To", "Email", "Address", "Registered"];
    const body = rows.map((r) => [r.full_name, r.village, r.mobile, r.study_from, r.study_to, r.email, r.current_address, r.created_at].map(csvCell).join(","));
    const blob = new Blob(["\uFEFF" + [head.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "poster-registrations.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (q.isPending) return <p className="mt-4 text-sm text-muted-foreground">Loading registrations…</p>;
  if (q.isError) return <p className="mt-4 text-sm text-destructive">Could not load registrations.</p>;
  return (
    <section className="mt-4 min-w-0">
      <div className="grid gap-3 sm:flex sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Poster registrations (/myposter): {q.data.total}</p>
        <div className="grid gap-2 sm:flex">
          <Input aria-label="Search registrations" placeholder="Search name, village, mobile" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button variant="outline" onClick={exportCsv} disabled={rows.length === 0}>Export CSV</Button>
        </div>
      </div>
      <ul className="mt-4 grid gap-3">
        {rows.map((r) => (
          <li key={r.id} className="grid min-w-0 gap-1 rounded-lg border bg-card p-4 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0 break-words">
              <strong className="block">{r.full_name}</strong>
              <span className="text-muted-foreground">{r.village} · {r.mobile} · {r.study_from}–{r.study_to}{r.email ? ` · ${r.email}` : ""}</span>
              {r.current_address && <span className="block text-muted-foreground">{r.current_address}</span>}
              <span className="block text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString("en-IN")}</span>
            </div>
            <Button variant="outline" size="sm" disabled={remove.isPending} onClick={() => { if (window.confirm(`Delete registration for ${r.full_name}?`)) remove.mutate(r.id); }}>Delete</Button>
          </li>
        ))}
        {rows.length === 0 && <li className="text-sm text-muted-foreground">No registrations.</li>}
      </ul>
    </section>
  );
}
