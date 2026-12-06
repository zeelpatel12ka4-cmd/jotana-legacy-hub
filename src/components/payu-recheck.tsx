import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { recheckDonationWithPayu } from "@/lib/admin.functions";

export function PayuRecheckButton({ txnid }: { txnid: string }) {
  const recheck = useServerFn(recheckDonationWithPayu);
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => recheck({ data: { txnid } }),
    onSuccess: result => { if (result.verified) qc.invalidateQueries({ queryKey: ["admin-dashboard"] }); },
  });
  return <div className="min-w-0 space-y-2">
    <Button variant="outline" className="min-h-12 whitespace-normal" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
      <RefreshCw className="size-4 shrink-0" aria-hidden="true" />{mutation.isPending ? "Rechecking…" : "Recheck with PayU"}
    </Button>
    {mutation.data ? <p role="status" className="max-w-sm text-sm text-muted-foreground">{mutation.data.message}</p> : null}
    {mutation.isError ? <p role="alert" className="max-w-sm text-sm text-destructive">Recheck could not be completed. Refresh and try again.</p> : null}
  </div>;
}