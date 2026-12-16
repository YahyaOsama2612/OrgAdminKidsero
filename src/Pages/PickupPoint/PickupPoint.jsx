import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin } from "lucide-react";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import { PointMapPicker } from "@/components/MapPicker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";
import { IMPORT_CONFIGS } from "@/config/imports";

const filtersConfig = [
  { key: "zoneId", label: "All zones", type: "select", endpoint: `${API}/zones` },
];

export default function PickupPoint() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("pickup_points");
  const [filters, setFilters] = useState({});
  const [mapPoint, setMapPoint] = useState(null);
  const list = usePaginatedList("pickup-points", `${API}/pickup-points`, filters);

  const columns = [
    { id: "name", header: "Name", cell: ({ row }) => pick(row.original, "pickupPointName") },
    { id: "address", header: "Address", cell: ({ row }) => pick(row.original, "address") || "–" },
    { id: "zone", header: "Zone", cell: ({ row }) => pick(row.original, "zoneName") || "–" },
    {
      id: "coords",
      header: "Coordinates",
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.lat}, {row.original.lng}</span>
      ),
    },
    {
      id: "map",
      header: "Map",
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs"
          onClick={() => setMapPoint(row.original)}
        >
          <MapPin className="h-3.5 w-3.5" />
          View Map
        </Button>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <GenericDataTable
        title="Pickup Points"
        columns={columns}
        {...list.tableProps}
        queryKey="pickup-points"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/pickup-points` : undefined}
        onAdd={perms.add ? () => navigate("/pickup-points/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/pickup-points/edit/${row.id}`) : undefined}
        importConfig={perms.add ? IMPORT_CONFIGS.pickupPoints : undefined}
      />

      <Dialog
        open={!!mapPoint}
        onOpenChange={(open) => {
          if (!open) setMapPoint(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {mapPoint ? pick(mapPoint, "pickupPointName") : "Pickup Point Map"}
            </DialogTitle>
          </DialogHeader>
          {mapPoint && (
            <PointMapPicker
              lat={mapPoint.lat}
              lng={mapPoint.lng}
              readOnly
              height="400px"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
