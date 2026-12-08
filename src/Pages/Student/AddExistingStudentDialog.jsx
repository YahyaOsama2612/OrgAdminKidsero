import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Search, UserPlus } from "lucide-react";
import { toast } from "sonner";
import api from "@/api/axios";
import { API } from "@/config/api";
import { unwrapList } from "@/lib/response";
import { errorDetails, errorMessage } from "@/lib/errors";
import { useOptions } from "@/hooks/useOptions";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import StatusBadge from "@/components/StatusBadge";

export default function AddExistingStudentDialog({ open, onOpenChange }) {
  const pick = usePick();
  const t = useT();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);
  const [grade, setGrade] = useState("");
  const [classroom, setClassroom] = useState("");
  const [zoneId, setZoneId] = useState("");

  const { options: zones } = useOptions(`${API}/zones`, { enabled: open });

  const resetForm = () => {
    setSearch("");
    setQ("");
    setSelected(null);
    setGrade("");
    setClassroom("");
    setZoneId("");
  };

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) resetForm();
    onOpenChange(nextOpen);
  };

  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data: students = [], isFetching } = useQuery({
    queryKey: ["existing-students", q],
    queryFn: async () => {
      const res = await api.get(`${API}/students/existing`, {
        params: q ? { search: q } : {},
      });
      return unwrapList(res.data).items;
    },
    enabled: open,
  });

  const mutation = useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post(`${API}/students/add-existing`, payload);
      return data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["student-transfers"] });
      if (res?.data?.status === "pending") {
        toast.info(res.message || "Transfer request sent to the parent");
      } else {
        toast.success(res?.message || "Student added");
      }
      resetForm();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(errorMessage(error), { description: errorDetails(error) });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selected) {
      toast.error(t("Please select a student."));
      return;
    }
    if (!grade.trim() || !classroom.trim() || !zoneId) {
      toast.error(t("Grade, classroom, and zone are required."));
      return;
    }
    mutation.mutate({
      studentId: selected.id,
      grade: grade.trim(),
      classroom: classroom.trim(),
      zoneId,
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("Add Existing Student")}</DialogTitle>
          <DialogDescription>
            {t("Search for a student on the platform. If they belong to another organization, a transfer request will be sent to their linked parent.")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>{t("Find Student")}</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder={t("Search by name, code, or phone...")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 divide-y bg-white">
              {isFetching ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  {t("Searching...")}
                </div>
              ) : students.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  {t("No students found")}
                </div>
              ) : (
                students.map((st) => {
                  const isSelected = selected?.id === st.id;
                  const orgName =
                    pick(st.organization, "name") || st.organizationName;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setSelected(st);
                        if (st.grade && !grade) setGrade(String(st.grade));
                        if (st.classroom && !classroom)
                          setClassroom(String(st.classroom));
                      }}
                      className={`w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                        isSelected
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">
                          {pick(st, "name")}{" "}
                          {st.studentCode && (
                            <span className="text-xs font-mono text-slate-400">
                              ({st.studentCode})
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 truncate">
                          {st.parentNum || t("No parent phone")}
                        </div>
                      </div>
                      {orgName ? (
                        <StatusBadge tone="amber">{orgName}</StatusBadge>
                      ) : (
                        <StatusBadge tone="green">{t("Unassigned")}</StatusBadge>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="existing-grade">{t("Grade")}</Label>
              <Input
                id="existing-grade"
                placeholder="e.g. 5"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="existing-classroom">{t("Classroom")}</Label>
              <Input
                id="existing-classroom"
                placeholder="e.g. A"
                value={classroom}
                onChange={(e) => setClassroom(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t("Zone")}</Label>
              <Select value={zoneId} onValueChange={setZoneId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("Select zone...")} />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((z) => (
                    <SelectItem key={z.value} value={String(z.value)}>
                      {t(z.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending || !selected}>
              {mutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 h-4 w-4" />
              )}
              Add Student
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
