import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  addLeaderboardDonation,
  createLeaderboardDonor,
  deleteLeaderboardDonor,
  listLeaderboardDonors,
  setLeaderboardAmount,
  updateLeaderboardDonor,
  updateLeaderboardReceiptStatus,
} from "@/lib/leaderboard.functions";
import {
  addLeaderboardDonationInput,
  createLeaderboardDonorInput,
  formatLeaderboardInr,
  setLeaderboardAmountInput,
  updateLeaderboardDonorInput,
  updateLeaderboardReceiptStatusInput,
  type UpdateLeaderboardReceiptStatusInput,
} from "@/lib/leaderboard";
import { AdminLeaderboardCsv } from "./admin-leaderboard-csv";
import { AdminDonorPledges } from "./admin-donor-pledges";

type Donor = {
  id: string;
  donor_name: string;
  address: string;
  mobile: string | null;
  reference: string | null;
  total: number;
  donation_received_status: "pending" | "received";
  received_through: "online" | "offline" | "cheque" | null;
  received_on: string | null;
  created_at: string;
  updated_at: string;
};

type ReceiptTrackingForm = {
  donationReceivedStatus: "pending" | "received";
  receivedThrough: "" | "online" | "offline" | "cheque";
  receivedOn: string;
};

const emptyReceiptTracking: ReceiptTrackingForm = { donationReceivedStatus: "pending", receivedThrough: "", receivedOn: "" };
const inputClass = "min-h-12 bg-card text-base";

export function AdminLeaderboard() {
  const qc = useQueryClient();
  const list = useServerFn(listLeaderboardDonors);
  const createFn = useServerFn(createLeaderboardDonor);
  const addFn = useServerFn(addLeaderboardDonation);
  const setAmountFn = useServerFn(setLeaderboardAmount);
  const updateFn = useServerFn(updateLeaderboardDonor);
  const updateReceiptFn = useServerFn(updateLeaderboardReceiptStatus);
  const deleteFn = useServerFn(deleteLeaderboardDonor);
  const query = useQuery({ queryKey: ["admin-leaderboard"], queryFn: () => list() });
  const [search, setSearch] = useState("");
  const [createForm, setCreateForm] = useState({ donorName: "", address: "", mobile: "", reference: "", amount: "", ...emptyReceiptTracking });

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ["admin-leaderboard"] });
    void qc.invalidateQueries({ queryKey: ["public-leaderboard"] });
  };
  const create = useMutation({ mutationFn: createFn, onSuccess: () => { setCreateForm({ donorName: "", address: "", mobile: "", reference: "", amount: "", ...emptyReceiptTracking }); refresh(); toast.success("Donor added to the leaderboard"); } });
  const add = useMutation({ mutationFn: addFn, onSuccess: () => { refresh(); toast.success("Cumulative donation total updated"); } });
  const replace = useMutation({ mutationFn: setAmountFn, onSuccess: () => { refresh(); toast.success("Cumulative amount replaced – કુલ રકમ સુધારવામાં આવી"); } });
  const update = useMutation({ mutationFn: updateFn, onSuccess: () => { refresh(); toast.success("Donor details updated"); } });
  const updateReceipt = useMutation({ mutationFn: updateReceiptFn, onSuccess: () => { refresh(); toast.success("Receipt status updated"); } });
  const remove = useMutation({ mutationFn: deleteFn, onSuccess: () => { refresh(); toast.success("Donor removed from the leaderboard"); } });

  const rows = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    const all = query.data ?? [];
    return term ? all.filter(row => [row.donor_name, row.address, row.mobile ?? ""].some(value => value.toLocaleLowerCase().includes(term))) : all;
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
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Separate donor-recognition entries only. Nothing here reads from or changes online donations, PayU, receipts or offline collections. Mobile numbers and references stay private.</p>
        <Button asChild variant="link" className="mt-1 min-h-11 px-0"><a href="/donation-leaderboard" target="_blank" rel="noreferrer">Open public leaderboard</a></Button>
      </div>

      <AdminLeaderboardCsv />
      <AdminDonorPledges />

      <details className="mt-4 rounded-lg border bg-card p-4">
        <summary className="min-h-11 cursor-pointer py-2 font-bold">Add a donor</summary>
        <form onSubmit={submitCreate} noValidate className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="leaderboard-name">Donor name</Label><Input id="leaderboard-name" required maxLength={120} value={createForm.donorName} onChange={e => setCreateForm(form => ({ ...form, donorName: e.target.value }))} className={inputClass} /></div>
          <div className="grid gap-2"><Label htmlFor="leaderboard-mobile">Mobile (optional, admin only)</Label><Input id="leaderboard-mobile" inputMode="tel" autoComplete="tel" value={createForm.mobile} onChange={e => setCreateForm(form => ({ ...form, mobile: e.target.value }))} className={inputClass} placeholder="9876543210" /></div>
          <div className="grid gap-2 sm:col-span-2"><Label htmlFor="leaderboard-address">Public address</Label><Input id="leaderboard-address" required maxLength={240} value={createForm.address} onChange={e => setCreateForm(form => ({ ...form, address: e.target.value }))} className={inputClass} /></div>
          <div className="grid gap-2 sm:col-span-2"><Label htmlFor="leaderboard-reference">Reference</Label><Input id="leaderboard-reference" maxLength={500} value={createForm.reference} onChange={e => setCreateForm(form => ({ ...form, reference: e.target.value }))} className={inputClass} placeholder="Enter reference person or details (optional)" /></div>
          <div className="grid gap-2"><Label htmlFor="leaderboard-amount">Initial cumulative amount (₹)</Label><Input id="leaderboard-amount" required inputMode="decimal" value={createForm.amount} onChange={e => setCreateForm(form => ({ ...form, amount: e.target.value }))} className={inputClass} placeholder="0.00" /></div>
          <div className="sm:col-span-2"><ReceiptTrackingFields idPrefix="create-receipt" value={createForm} onChange={receipt => setCreateForm(form => ({ ...form, ...receipt }))} /></div>
          <div className="flex items-end sm:col-span-2"><Button type="submit" className="min-h-12 w-full sm:w-auto" disabled={create.isPending}><Plus />{create.isPending ? "Adding…" : "Add donor"}</Button></div>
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
      {updateReceipt.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{updateReceipt.error.message}</p> : null}
      {remove.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{remove.error.message}</p> : null}

      <ul className="mt-4 grid gap-4">
        {rows.map(donor => <DonorAdminCard key={donor.id} donor={donor} busy={add.isPending || replace.isPending || update.isPending || updateReceipt.isPending || remove.isPending}
          onAdd={async amount => { await add.mutateAsync({ data: { id: donor.id, amount } }); }}
          onReplace={async (amount, currentAmount) => { await replace.mutateAsync({ data: { id: donor.id, amount, currentAmount, confirmed: true } }); }}
          onUpdate={async (donorName, address, reference) => { await update.mutateAsync({ data: { id: donor.id, donorName, address, reference } }); }}
          onReceipt={async receipt => { await updateReceipt.mutateAsync({ data: receipt }); }}
          onDelete={() => { if (window.confirm(`Delete ${donor.donor_name} and its cumulative leaderboard total? This cannot be undone.`)) remove.mutate({ data: { id: donor.id } }); }} />)}
      </ul>
      {!query.isPending && rows.length === 0 ? <p className="mt-4 rounded-lg border border-dashed p-6 text-center text-muted-foreground">{search ? "No donors match this search." : "No leaderboard donors yet. Add the first manually verified donor above."}</p> : null}
    </section>
  );
}

function DonorAdminCard({ donor, busy, onAdd, onReplace, onUpdate, onReceipt, onDelete }: {
  donor: Donor;
  busy: boolean;
  onAdd: (amount: string) => Promise<void>;
  onReplace: (amount: string, currentAmount: string) => Promise<void>;
  onUpdate: (name: string, address: string, reference: string | null) => Promise<void>;
  onReceipt: (receipt: UpdateLeaderboardReceiptStatusInput) => Promise<void>;
  onDelete: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [name, setName] = useState(donor.donor_name);
  const [address, setAddress] = useState(donor.address);
  const [reference, setReference] = useState(donor.reference ?? "");
  const [receipt, setReceipt] = useState<ReceiptTrackingForm>({
    donationReceivedStatus: donor.donation_received_status,
    receivedThrough: donor.received_through ?? "",
    receivedOn: donor.received_on ?? "",
  });
  const [editingAmount, setEditingAmount] = useState(false);
  const [replacement, setReplacement] = useState("");
  const [currentAmount, setCurrentAmount] = useState("");
  const [replacementError, setReplacementError] = useState("");

  async function submitReplacement(event: FormEvent) {
    event.preventDefault();
    const parsed = setLeaderboardAmountInput.safeParse({ id: donor.id, amount: replacement, currentAmount, confirmed: true });
    if (!parsed.success) {
      setReplacementError(parsed.error.issues[0]?.message ?? "Enter a valid amount");
      return;
    }
    if (!window.confirm(`Replace ${donor.donor_name}'s current cumulative amount ${formatLeaderboardInr(Number(currentAmount))} with ${formatLeaderboardInr(Number(parsed.data.amount))}? This replaces the total; it does not add a donation. – આ રકમ હાલની કુલ રકમને બદલે છે, નવી સહયોગ રકમ ઉમેરતી નથી.`)) return;
    setReplacementError("");
    try {
      await onReplace(parsed.data.amount, parsed.data.currentAmount);
      setEditingAmount(false);
    } catch (error) {
      setReplacementError(error instanceof Error ? error.message : "Amount could not be replaced");
    }
  }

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
    const parsed = updateLeaderboardDonorInput.safeParse({ id: donor.id, donorName: name, address, reference });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check donor details");
      return;
    }
    try {
      await onUpdate(parsed.data.donorName, parsed.data.address, parsed.data.reference);
    } catch {
      // The parent mutation displays the error and preserves edits for retry.
    }
  }

  async function submitReceipt(event: FormEvent) {
    event.preventDefault();
    const parsed = updateLeaderboardReceiptStatusInput.safeParse({ id: donor.id, ...receipt });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check the receipt status details");
      return;
    }
    try {
      await onReceipt(parsed.data);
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
          <p className="mt-1 text-sm text-muted-foreground">Admin-only mobile: {donor.mobile ?? "Not supplied"}</p>
          <p className="mt-1 break-words text-sm text-muted-foreground">Admin-only reference: {donor.reference ?? "Not supplied"}</p>
          <p className="mt-3 text-xl font-extrabold text-maroon">{formatLeaderboardInr(donor.total)}</p>
          <Button type="button" variant="outline" disabled={busy} className="mt-3 min-h-11" onClick={() => { setReplacement(donor.total.toFixed(2)); setCurrentAmount(donor.total.toFixed(2)); setReplacementError(""); setEditingAmount(true); }}>Edit Amount – રકમ સુધારો</Button>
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
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">Edit name, address or reference</summary>
          <form onSubmit={submitDetails} noValidate className="mt-2 grid gap-2">
            <Label htmlFor={`name-${donor.id}`} className="sr-only">Donor name</Label><Input id={`name-${donor.id}`} required maxLength={120} value={name} onChange={e => setName(e.target.value)} className={inputClass} />
            <Label htmlFor={`address-${donor.id}`} className="sr-only">Public address</Label><Input id={`address-${donor.id}`} required maxLength={240} value={address} onChange={e => setAddress(e.target.value)} className={inputClass} />
            <Label htmlFor={`reference-${donor.id}`}>Reference</Label><Input id={`reference-${donor.id}`} maxLength={500} value={reference} onChange={e => setReference(e.target.value)} className={inputClass} placeholder="Enter reference person or details (optional)" />
            <Button type="submit" variant="outline" disabled={busy} className="min-h-12"><Save />Save details</Button>
          </form>
        </details>
        <details className="rounded-md border p-3">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">Edit receipt status</summary>
          <p className="mt-2 text-sm text-muted-foreground">Internal admin information only; never shown publicly.</p>
          <form onSubmit={submitReceipt} noValidate className="mt-2 grid gap-3">
            <ReceiptTrackingFields idPrefix={`receipt-${donor.id}`} value={receipt} onChange={setReceipt} />
            <Button type="submit" variant="outline" disabled={busy} className="min-h-12"><Save />Save receipt status</Button>
          </form>
        </details>
      </div>
      <Dialog open={editingAmount} onOpenChange={open => { if (!busy) setEditingAmount(open); }}>
        <DialogContent>
          <DialogTitle>Edit Amount – રકમ સુધારો</DialogTitle>
          <DialogDescription>Replace the current cumulative amount for {donor.donor_name}. This does not add a contribution. – હાલની કુલ રકમ બદલો; નવો સહયોગ ઉમેરાતો નથી.</DialogDescription>
          <p>Current amount – હાલની રકમ: {formatLeaderboardInr(Number(currentAmount))}</p>
          <form onSubmit={submitReplacement} noValidate className="grid gap-3">
            <Label htmlFor={`replace-${donor.id}`}>Corrected cumulative amount (₹) – સુધારેલી કુલ રકમ</Label>
            <Input id={`replace-${donor.id}`} required inputMode="decimal" value={replacement} onChange={e => setReplacement(e.target.value)} className={inputClass} />
            {replacementError ? <p role="alert" className="text-sm text-destructive">{replacementError}</p> : null}
            <Button type="submit" disabled={busy} className="min-h-12"><Save />{busy ? "Saving… – સાચવી રહ્યા છીએ…" : "Replace total – કુલ રકમ બદલો"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </li>
  );
}

function ReceiptTrackingFields({ idPrefix, value, onChange }: {
  idPrefix: string;
  value: ReceiptTrackingForm;
  onChange: (value: ReceiptTrackingForm) => void;
}) {
  const received = value.donationReceivedStatus === "received";
  return (
    <div className="grid gap-4 rounded-md border bg-surface-warm p-3">
      <fieldset>
        <legend className="text-sm font-medium">Donation received?</legend>
        <div className="mt-1 flex flex-wrap gap-x-6">
          {(["pending", "received"] as const).map(status => (
            <label key={status} className="flex min-h-11 items-center gap-2 text-sm capitalize">
              <input
                type="radio"
                name={`${idPrefix}-status`}
                value={status}
                checked={value.donationReceivedStatus === status}
                onChange={() => onChange(status === "pending"
                  ? { donationReceivedStatus: "pending", receivedThrough: "", receivedOn: "" }
                  : { ...value, donationReceivedStatus: "received" })}
                className="h-4 w-4"
              />
              {status}
            </label>
          ))}
        </div>
      </fieldset>
      {received ? (
        <>
          <fieldset>
            <legend className="text-sm font-medium">Received through</legend>
            <div className="mt-1 flex flex-wrap gap-x-6">
              {([
                ["online", "Online"],
                ["offline", "Offline (Cash)"],
                ["cheque", "Cheque"],
              ] as const).map(([method, label]) => (
                <label key={method} className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name={`${idPrefix}-through`}
                    value={method}
                    required
                    checked={value.receivedThrough === method}
                    onChange={() => onChange({ ...value, receivedThrough: method })}
                    className="h-4 w-4"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-2">
            <Label htmlFor={`${idPrefix}-date`}>Date received</Label>
            <Input
              id={`${idPrefix}-date`}
              type="date"
              required
              value={value.receivedOn}
              onChange={event => onChange({ ...value, receivedOn: event.target.value })}
              className={inputClass}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
