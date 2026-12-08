import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/api/axios";
import { API } from "@/config/api";
import { errorDetails, errorMessage } from "@/lib/errors";
import { usePick, useT } from "@/store/useLangStore";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

export default function RequestPayoutDialog({ department, open, onOpenChange }) {
  const pick = usePick();
  const t = useT();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const available = Number(department?.wallet?.availableBalance ?? 0);

  const resetForm = () => {
    setAmount("");
    setNote("");
  };

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) resetForm();
    onOpenChange(nextOpen);
  };

  const mutation = useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post(
        `${API}/financial-departments/${department.id}/payouts`,
        payload,
      );
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["financial-departments"] });
      queryClient.invalidateQueries({ queryKey: ["financial-department"] });
      queryClient.invalidateQueries({ queryKey: [`department-payouts-${department.id}`] });
      toast.success(data?.message || t("Payout request submitted"));
      resetForm();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(errorMessage(error), { description: errorDetails(error) });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const raw = amount.trim();
    const num = Number(raw);
    if (!Number.isFinite(num) || num <= 0) {
      toast.error(t("Amount must be greater than 0."));
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
      toast.error(t("Amount can have at most 2 decimal places."));
      return;
    }
    if (num > available) {
      toast.error(t("Amount cannot exceed available balance ({{available}}).", { available }));
      return;
    }
    const payload = { amount: num };
    if (note.trim()) payload.note = note.trim();
    mutation.mutate(payload);
  };

  if (!department) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("Request Payout")}</DialogTitle>
          <DialogDescription>
            {pick(department, "name")} — {t("Available Balance")}:{" "}
            <span className="font-semibold text-slate-800">{available}</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="payout-amount">{t("Amount")}</Label>
            <Input
              id="payout-amount"
              type="number"
              step="0.01"
              min="0.01"
              max={available > 0 ? available : undefined}
              placeholder="e.g. 500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="payout-note">{t("Note (optional)")}</Label>
            <Textarea
              id="payout-note"
              rows={3}
              placeholder="e.g. Week 1"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              {t("Cancel")}
            </Button>
            <Button type="submit" disabled={mutation.isPending || available <= 0}>
              {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("Submit Request")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
