# kidsero-orgadmin

Kidsero Organization Admin panel, built on the same structure as the Keeto dashboard:
React 19 + Vite + Tailwind v4 + shadcn/ui, TanStack Query/Table, react-hook-form, zustand.

    npm install
    cp .env.example .env     # set VITE_BASE_URL, or leave it empty and run the backend on :3000 (dev proxy)
    npm run dev

All requests go to `${VITE_BASE_URL}/api/organization/...` (see `src/config/api.js`).

## Structure (same as Keeto)

- `src/config/modules.jsx`   module registry: drives the Home cards and the sidebar (`module` = permission name)
- `src/router.jsx`           all routes: `/x` list, `/x/add`, `/x/edit/:id`
- `src/Pages/<Module>/`      `X.jsx` list page (GenericDataTable) + `XAdd.jsx` add/edit page (AddPage)
- `src/components/`          Layout, AppSidebar, Login, GenericDataTable, AddPage, DeleteDialog, … and `ui/` (shadcn)
- `src/hooks/`               useGet, usePost, useUpdate, useDelete, useLogin + Kidsero helpers:
  - `usePaginatedList`  server-side page / limit / search / filters (contract 0.4), spread `list.tableProps` into GenericDataTable
  - `useRecord`         GET one record for an edit page
  - `useOptions`        select options from a list endpoint
  - `usePermissions`    add / edit / delete flags for a module
- `src/store/`               useAuthStore (token + user), useSidebarStore (active module), useLangStore (English/Arabic)
- `src/lib/`                 permissions, response unwrapping, payload helpers (images as Base64 FileUpload), errors

## Add a module

1. Create `src/Pages/Thing/Thing.jsx` and `ThingAdd.jsx` (copy `Country`).
2. Add the routes in `src/router.jsx` (`...crud("things", Thing, ThingAdd)`).
3. Add an item to `src/config/modules.jsx`.

## Assumptions to confirm with the backend

- `module` keys in modules.jsx must match the names returned by GET /role/permissions.
- Empty permissions array = full access (contract 0.8).
- Images are sent as `{ fileName, mimeType, base64 }`, JPG/PNG up to 5 MB; on edit an image is only sent when a new one is chosen.
- The Arabic toggle switches direction and bilingual data names; UI labels are English only.
- Route stop `order` is sent from list position (1, 2, 3, …).
- Trip students are sent as `{ studentId, pickupPointId }`.

## Trip track

Trips that are inProgress or finished get a Track button: `/trips/:id/track` shows stop statuses and alerts (polls every 10 s while live).
