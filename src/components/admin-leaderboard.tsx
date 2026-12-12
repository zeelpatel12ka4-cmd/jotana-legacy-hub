import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addLeaderboardDonation,
  createLeaderboardDonor,
  deleteLeaderboardDonor,
  listLeaderboardDonors,
  updateLeaderboardDonor,
} from "@/lib/leaderboard.functions";
import {
  addLeaderboardDonationInput,
  createLeaderboardDonorInput,
  formatLeaderboardInr,
  updateLeaderboardDonorInput,
} from "@/lib/leaderboard";

type Donor = {
  id: string;
  donor_name: string;
  address: string;
  mobile: string;
  total: number;
  created_at: string;
  updated_at: string;
};

const inputClass = "min-h-12 bg-card text-base";

export function AdminLeaderboard() {
  const qc = useQueryClient();
  const list = useServerFn(listLeaderboardDonors);
  const createFn = useServerFn(createLeaderboardDonor);
  const addFn = useServerFn(addLeaderboardDonation);
  const updateFn = useServerFn(updateLeaderboardDonor);
  const deleteFn = useServerFn(deleteLeaderboardDonor);
  const query = useQuery({ queryKey: ["admin-leaderboard"], queryFn: () => list() });
  const [search, setSearch] = useState("");
  const [createForm, setCreateForm] = useState({ donorName: "", address: "", mobile: "", amount: "" });

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["admin-leaderboard"] });
    void qc.invalidateQueries({ queryKey: ["public-leaderboard"] });
  };
  const create = useMutation({ mutationFn: createFn, onSuccess: () => { setCreateForm({ donorName: "", address: "", mobile: "", amount: "" }); refresh(); toast.success("Donor added to the leaderboard"); } });
  const add = useMutation({ mutationFn: addFn, onSuccess: () => { refresh(); toast.success("Cumulative donation total updated"); } });
  const update = useMutation({ mutationFn: updateFn, onSuccess: () => { refresh(); toast.success("Donor details updated"); } });
  const remove = useMutation({ mutationFn: deleteFn, onSuccess: () => { refresh(); toast.success("Donor removed from the leaderboard"); } });

  const rows = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    const all = query.data ?? [];
    return term ? all.filter(row => [row.donor_name, row.address, row.mobile].some(value => value.toLocaleLowerCase().includes(term))) : all;
  }, [query.data, search]);

  function submitCreate(event: FormEvent) {
    event.preventDefault();
    const parsed = createLeaderboardDonorInput.safeParse(createForm);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check the donor details");
      return;
    }
    create.mutate({ data: parsed.data });
  }

  return (
    <section className="mt-4 min-w-0" aria-labelledby="leaderboard-admin-title">
      <div className="rounded-lg border bg-surface-warm p-4">
        <h2 id="leaderboard-admin-title" className="text-lg font-bold text-navy">Donation Leaderboard</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Separate donor-recognition entries only. Nothing here reads from or changes online donations, PayU, receipts or offline collections. Mobile numbers stay private.</p>
        <Button asChild variant="link" className="mt-1 min-h-11 px-0"><a href="/donation-leaderboard" target="_blank" rel="noreferrer">Open public leaderboard</a></Button>
      </div>

      <details className="mt-4 rounded-lg border bg-card p-4">
        <summary className="min-h-11 cursor-pointer py-2 font-bold">Add a donor</summary>
        <form onSubmit={submitCreate} noValidate className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="leaderboard-name">Donor name</Label><Input id="leaderboard-name" required maxLength={120} value={createForm.donorName} onChange={e => setCreateForm(form => ({ ...form, donorName: e.target.value }))} className={inputClass} /></div>
          <div className="grid gap-2"><Label htmlFor="leaderboard-mobile">Mobile (admin only)</Label><Input id="leaderboard-mobile" required inputMode="tel" autoComplete="tel" value={createForm.mobile} onChange={e => setCreateForm(form => ({ ...form, mobile: e.target.value }))} className={inputClass} placeholder="9876543210" /></div>
          <div className="grid gap-2 sm:col-span-2"><Label htmlFor="leaderboard-address">Public address</Label><Input id="leaderboard-address" required maxLength={240} value={createForm.address} onChange={e => setCreateForm(form => ({ ...form, address: e.target.value }))} className={inputClass} /></div>
          <div className="grid gap-2"><Label htmlFor="leaderboard-amount">Initial cumulative amount (₹)</Label><Input id="leaderboard-amount" required inputMode="decimal" value={createForm.amount} onChange={e => setCreateForm(form => ({ ...form, amount: e.target.value }))} className={inputClass} placeholder="0.00" /></div>
          <div className="flex items-end"><Button type="submit" className="min-h-12 w-full sm:w-auto" disabled={create.isPending}><Plus />{create.isPending ? "Adding…" : "Add donor"}</Button></div>
        </form>
        {create.isError ? <p role="alert" className="mt-3 text-sm text-destructive">{create.error.message}</p> : null}
      </details>

      <div className="mt-5 grid gap-3 sm:flex sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{query.data?.length ?? 0} leaderboard donors</p>
        <Input aria-label="Search leaderboard donors" placeholder="Search name, address or mobile" value={search} onChange={e => setSearch(e.target.value)} className="min-h-12 sm:max-w-sm" />
      </div>

      {query.isPending ? <p className="mt-4 text-muted-foreground">Loading leaderboard donors…</p> : null}
      {query.isError ? <p role="alert" className="mt-4 text-destructive">Leaderboard records could not be loaded.</p> : null}
      {add.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{add.error.message}</p> : null}
      {update.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{update.error.message}</p> : null}
      {remove.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{remove.error.message}</p> : null}

      <ul className="mt-4 grid gap-4">
        {rows.map(donor => <DonorAdminCard key={donor.id} donor={donor} busy={add.isPending || update.isPending || remove.isPending}
          onAdd={async amount => { await add.mutateAsync({ data: { id: donor.id, amount } }); }}
          onUpdate={async (donorName, address) => { await update.mutateAsync({ data: { id: donor.id, donorName, address } }); }}
          onDelete={() => { if (window.confirm(`Delete ${donor.donor_name} and its cumulative leaderboard total? This cannot be undone.`)) remove.mutate({ data: { id: donor.id } }); }} />)}
      </ul>
      {!query.isPending && rows.length === 0 ? <p className="mt-4 rounded-lg border border-dashed p-6 text-center text-muted-foreground">{search ? "No donors match this search." : "No leaderboard donors yet. Add the first manually verified donor above."}</p> : null}
    </section>
  );
}

function DonorAdminCard({ donor, busy, onAdd, onUpdate, onDelete }: {
  donor: Donor;
  busy: boolean;
  onAdd: (amount: string) => Promise<void>;
  onUpdate: (name: string, address: string) => Promise<void>;
  onDelete: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [name, setName] = useState(donor.donor_name);
  const [address, setAddress] = useState(donor.address);

  async function submitAmount(event: FormEvent) {
    event.preventDefault();
    const parsed = addLeaderboardDonationInput.safeParse({ id: donor.id, amount });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Enter a valid amount");
      return;
    }
    try {
      await onAdd(parsed.data.amount);
      setAmount("");
    } catch {
      // The parent mutation displays the error and preserves the amount for retry.
    }
  }

  async function submitDetails(event: FormEvent) {
    event.preventDefault();
    const parsed = updateLeaderboardDonorInput.safeParse({ id: donor.id, donorName: name, address });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check donor details");
      return;
    }
    try {
      await onUpdate(parsed.data.donorName, parsed.data.address);
    } catch {
      // The parent mutation displays the error and preserves edits for retry.
    }
  }

  return (
    <li className="min-w-0 rounded-lg border bg-card p-4">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
        <div className="min-w-0">
          <h3 className="break-words text-lg font-bold text-navy">{donor.donor_name}</h3>
          <p className="mt-1 break-words text-sm text-muted-foreground">{donor.address}</p>
          <p className="mt-1 text-sm text-muted-foreground">Admin-only mobile: {donor.mobile}</p>
          <p className="mt-3 text-xl font-extrabold text-maroon">{formatLeaderboardInr(donor.total)}</p>
        </div>
        <Button type="button" variant="destructive" disabled={busy} onClick={onDelete} className="min-h-11"><Trash2 />Delete</Button>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <details className="rounded-md border p-3">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">Add another donation</summary>
          <form onSubmit={submitAmount} noValidate className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Label htmlFor={`add-${donor.id}`} className="sr-only">Additional amount for {donor.donor_name}</Label>
            <Input id={`add-${donor.id}`} required inputMode="decimal" placeholder="Amount (₹)" value={amount} onChange={e => setAmount(e.target.value)} className={inputClass} />
            <Button type="submit" disabled={busy} className="min-h-12 shrink-0"><Plus />Add to total</Button>
          </form>
        </details>
        <details className="rounded-md border p-3">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">Edit name or address</summary>
          <form onSubmit={submitDetails} noValidate className="mt-2 grid gap-2">
            <Label htmlFor={`name-${donor.id}`} className="sr-only">Donor name</Label><Input id={`name-${donor.id}`} required maxLength={120} value={name} onChange={e => setName(e.target.value)} className={inputClass} />
            <Label htmlFor={`address-${donor.id}`} className="sr-only">Public address</Label><Input id={`address-${donor.id}`} required maxLength={240} value={address} onChange={e => setAddress(e.target.value)} className={inputClass} />
            <Button type="submit" variant="outline" disabled={busy} className="min-h-12"><Save />Save details</Button>
          </form>
        </details>
      </div>
    </li>
  );
}
