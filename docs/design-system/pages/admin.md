# Admin Page Override

- Admin is dense, restrained and audit-oriented.
- Use tables for tabular content; avoid card grids for large records.
- Role and workflow status changes require clear confirmation copy.
- Audit history must be readable, filterable and persistent after Step 6.
- AI ops controls expose provider, alias, rollout, schema and status without private prompt leakage.
- Tabs/segmented controls need `aria-selected` or equivalent semantics.
- Error and permission failures use role alert and avoid leaking sensitive internals.

## Step 5 Implementation Notes

- `src/components/admin/Phase10AdminClient.tsx` now uses `tablist`, `tab`, `tabpanel`, `aria-selected` and stable tab/panel IDs.
- Admin access/load failures now use the shared unauthorized state with alert semantics and a retry action.
- Admin route-group loading/error boundaries were added for permission and data-load recovery states.
