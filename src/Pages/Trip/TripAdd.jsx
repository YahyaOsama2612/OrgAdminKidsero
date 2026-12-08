import { useState } from "react";
import { useParams } from "react-router-dom";
import { Controller } from "react-hook-form";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import StudentStopsEditor from "@/components/StudentStopsEditor";
import { FieldError } from "@/components/FormEffects";
import { Label } from "@/components/ui/label";
import { useRecord } from "@/hooks/useRecord";
import { useOptions } from "@/hooks/useOptions";
import { dropBlank } from "@/lib/payload";
import { RIDE_TYPES } from "@/config/options";
import { API } from "@/config/api";
import { useT } from "@/store/useLangStore";

const FREQUENCIES = [
  { value: "once", label: "Once" },
  { value: "repeat", label: "Repeat" },
];
const REPEAT_TYPES = [
  { value: "limited", label: "Limited (start and end date)" },
  { value: "unlimited", label: "Unlimited (start date only)" },
];
const str = (v) => (v != null ? String(v) : "");

// detail row -> form values
const toForm = (r) => ({
  id: r.id,
  rideName: r.rideName,
  rideNameAr: r.rideNameAr ?? "",
  rideType: r.rideType,
  frequency: r.frequency,
  repeatType: r.repeatType || "",
  startDate: r.startDate,
  endDate: r.endDate || "",
  startTime: r.startTime,
  driverId: str(r.driver?.id ?? r.driverId),
  coordinatorId: str(r.coordinator?.id ?? r.coordinatorId),
  vehicleId: str(r.vehicle?.id ?? r.vehicleId),
  routeId: str(r.route?.id ?? r.routeId),
  students: (r.students || []).map((s) => ({
    studentId: str(s.id ?? s.studentId),
    pickupPointId: str(s.pickupPointId),
  })),
});

const TripAdd = () => {
  const t = useT();
  const { id } = useParams();
  const { record, isFetching } = useRecord("trip", `${API}/trips`, id);

  // schedule fields depend on frequency / repeat type
  const [frequency, setFrequency] = useState();
  const [repeatType, setRepeatType] = useState();
  const freq = frequency ?? record?.frequency ?? "";
  const repeat = repeatType ?? record?.repeatType ?? "";

  const { options: drivers } = useOptions(`${API}/drivers`, { label: (o, pick) => pick(o, "name") });
  const { options: coordinators } = useOptions(`${API}/coordinators`, { label: (o, pick) => pick(o, "name") });
  const { options: vehicles } = useOptions(`${API}/vehicles`, {
    label: (o) => `Bus ${o.busNum} (${o.plateNum})`,
  });
  const { options: routes } = useOptions(`${API}/route`, {
    label: (o, pick) => pick(o, "routeName"),
  });

  const fields = [
    { name: "rideName", label: "Trip name (English)", required: true },
    { name: "rideNameAr", label: "Trip name (Arabic)", dir: "rtl" },
    { name: "rideType", label: "Ride type", type: "select", required: true, options: RIDE_TYPES },
    { name: "frequency", label: "Frequency", type: "select", required: true, options: FREQUENCIES, onChange: setFrequency },
    ...(freq === "repeat"
      ? [{ name: "repeatType", label: "Repeat type", type: "select", required: true, options: REPEAT_TYPES, onChange: setRepeatType }]
      : []),
    { name: "startDate", label: "Start date", type: "date", required: true },
    ...(freq === "repeat" && repeat === "limited"
      ? [{ name: "endDate", label: "End date", type: "date", required: true }]
      : []),
    { name: "startTime", label: "Start time", type: "time", required: true },
    { name: "driverId", label: "Driver", type: "select", required: true, options: drivers },
    { name: "coordinatorId", label: "Coordinator", type: "select", required: true, options: coordinators },
    { name: "vehicleId", label: "Vehicle", type: "select", required: true, options: vehicles },
    { name: "routeId", label: "Route", type: "select", required: true, options: routes },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="trip"
      apiUrl={`${API}/trips`}
      queryKey="trips"
      fields={fields}
      initialData={record ? toForm(record) : { students: [] }}
      transformPayload={(data) => {
        const out = dropBlank({
          rideName: data.rideName,
          rideNameAr: data.rideNameAr,
          rideType: data.rideType,
          frequency: data.frequency,
          repeatType: data.repeatType,
          startDate: data.startDate,
          endDate: data.endDate,
          startTime: data.startTime,
          driverId: data.driverId,
          coordinatorId: data.coordinatorId,
          vehicleId: data.vehicleId,
          routeId: data.routeId,
        });
        out.students = (data.students || []).map(({ studentId, pickupPointId }) => ({ studentId, pickupPointId }));
        // contract 2.14: once = startDate only; unlimited = no endDate
        if (data.frequency === "once") {
          delete out.repeatType;
          delete out.endDate;
        }
        if (data.repeatType === "unlimited") delete out.endDate;
        return out;
      }}
      onSuccessAction={() => window.history.back()}
    >
      {(form) => (
        <div className="space-y-2">
          <Label>{t("Students and their pickup points")}</Label>
          <Controller
            name="students"
            control={form.control}
            rules={{
              validate: (v) =>
                !(v || []).some((s) => !s.pickupPointId) ||
                "Choose a pickup point for every selected student.",
            }}
            render={({ field, fieldState }) => (
              <>
                <StudentStopsEditor
                  value={field.value}
                  onChange={field.onChange}
                  routeId={form.watch("routeId")}
                />
                <FieldError error={fieldState.error} />
              </>
            )}
          />
        </div>
      )}
    </AddPage>
  );
};

export default TripAdd;
