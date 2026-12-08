import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin } from "lucide-react";
import GenericDataTable from "@/components/GenericDataTable";
import StatusBadge from "@/components/StatusBadge";
import { ZoneMapPicker } from "@/components/MapPicker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick, useT } from "@/store/useLangStore";
import { API } from "@/config/api";

export default function Zone() {
  const navigate = useNavigate();
  const pick = usePick();
  const t = useT();
  const perms = usePermissions("zones");
  const list = usePaginatedList("zones", `${API}/zones`);
  const [mapZone, setMapZone] = useState(null);

  const columns = [
    { id: "name", header: "Zone", cell: ({ row }) => pick(row.original, "name") },
    { id: "type", header: "Type", cell: ({ row }) => <StatusBadge tone="blue">{row.original.zoneType}</StatusBadge> },
    {
      id: "coverage",
      header: "Coverage",
      cell: ({ row }) =>
        row.original.zoneType === "circle"
          ? `${row.original.coverageAreaRadius} m radius`
          : `${row.original.points?.length || 0} points`,
    },
    {
      id: "map",
      header: "Map",
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs"
          onClick={() => setMapZone(row.original)}
        >
          <MapPin className="h-3.5 w-3.5" />
          View Map
        </Button>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Zones"
        columns={columns}
        {...list.tableProps}
        queryKey="zones"
        // zones are created by the super admin: edit only here
        actions={perms.edit}
        onEdit={perms.edit ? (row) => navigate(`/zones/edit/${row.id}`) : undefined}
      />

      <Dialog
        open={!!mapZone}
        onOpenChange={(open) => {
          if (!open) setMapZone(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{mapZone ? pick(mapZone, "name") : t("Zone Map")}</DialogTitle>
          </DialogHeader>
          {mapZone && (
            <ZoneMapPicker
              zoneType={mapZone.zoneType}
              center={mapZone.centerOfCoverageArea}
              radius={mapZone.coverageAreaRadius}
              points={mapZone.points}
              readOnly
              height="400px"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
