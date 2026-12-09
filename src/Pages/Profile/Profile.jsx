import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import PageTitle from "@/components/PageTitle";
import StatusBadge from "@/components/StatusBadge";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUpdate } from "@/hooks/useUpdate";
import { unwrap } from "@/lib/response";
import { usePick, useT } from "@/store/useLangStore";
import { API } from "@/config/api";

export default function Profile() {
  const pick = usePick();
  const t = useT();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({});
  const updateMutation = useUpdate(`${API}/profile`, "profile");
  const { data: o, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => unwrap((await api.get(`${API}/profile`)).data),
  });

  if (isLoading || !o) return <LoadingSpinner className="py-24" />;

  const startEditing = () => {
    setForm({
      name: o.name || "",
      nameAr: o.nameAr || "",
      phone: o.phone || "",
      address: o.address || "",
      addressAr: o.addressAr || "",
    });
    setIsEditing(true);
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const rows = [
    [t("Email"), o.email],
    [t("Phone"), o.phone],
    [t("Address"), pick(o, "address")],
    [t("City"), pick(o, "cityName")],
    [t("Country"), pick(o, "countryName")],
    [t("Type"), pick(o, "orgTypeName")],
    [t("Collects cash itself"), o.orgCollectCash ? t("Yes") : t("No")],
    [t("Cutting date"), o.cuttingDate ? o.cuttingDate : t("Global default")],
    [t("Due duration"), o.dueDuration != null ? `${o.dueDuration} ${t("days")}` : t("Global default")],
    [t("Collect date"), o.collectDate ? o.collectDate : t("Global default")],
  ];

  return (
    <div className="container mx-auto py-10 max-w-3xl space-y-6">
      <PageTitle title="Profile" subtitle="Your organization details" />
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center gap-4">
            {o.logo ? (
              <img src={o.logo} alt="" className="h-16 w-16 rounded-2xl object-cover border" />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-primary/10" />
            )}
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-800">{pick(o, "name")}</h3>
              <StatusBadge tone={o.status === "active" ? "green" : "gray"}>{o.status}</StatusBadge>
            </div>
            {!isEditing && (
              <Button className="ms-auto" variant="outline" onClick={startEditing}>
                {t("Edit")}
              </Button>
            )}
          </div>
          {isEditing ? (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                updateMutation.mutate(
                  {
                    payload: {
                      name: form.name,
                      nameAr: form.nameAr,
                      phone: form.phone,
                      address: form.address,
                      addressAr: form.addressAr,
                    },
                  },
                  { onSuccess: () => setIsEditing(false) },
                );
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { name: "name", label: "Name (EN)" },
                  { name: "nameAr", label: "Name (AR)", dir: "rtl" },
                  { name: "phone", label: "Phone", type: "tel" },
                ].map((field) => (
                  <div key={field.name} className="space-y-2">
                    <Label htmlFor={field.name}>{t(field.label)}</Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      type={field.type || "text"}
                      dir={field.dir}
                      value={form[field.name]}
                      onChange={updateField}
                    />
                  </div>
                ))}
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="address">{t("Address (English)")}</Label>
                  <Textarea
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={updateField}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="addressAr">{t("Address (Arabic)")}</Label>
                  <Textarea
                    id="addressAr"
                    name="addressAr"
                    dir="rtl"
                    value={form.addressAr}
                    onChange={updateField}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={updateMutation.isPending}
                  onClick={() => setIsEditing(false)}
                >
                  {t("Cancel")}
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {t(updateMutation.isPending ? "Saving" : "Save")}
                </Button>
              </div>
            </form>
          ) : (
            <dl className="divide-y rounded-xl border">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-3 gap-4 px-4 py-3 text-sm">
                  <dt className="font-medium text-slate-500">{k}</dt>
                  <dd className="col-span-2 text-slate-800">{v || "–"}</dd>
                </div>
              ))}
            </dl>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
