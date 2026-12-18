# External hosting and data migration

## What this ZIP does

It lets a developer put the current dashboard source into GitHub. It does not create GitHub or Cloudflare accounts, connect a domain, migrate the live storage, configure an external identity provider or switch the current viewing URL.

## Hosting components

The application builds a Worker module at `dist/server/index.js`; its HTML, JS, styles, images and synthetic fallback dataset are embedded in that module. Persistent data uses an R2-compatible `BUCKET` binding. The current `.openai/hosting.json` is a Sites manifest, not a standalone Cloudflare deployment configuration.

A developer moving outside Sites must configure the new Worker's deployment, domain, `BUCKET` binding and authentication. Verify that the final Worker size and runtime fit the hosting account before switching traffic. Keep large production datasets in storage rather than adding them to the source bundle.

## Admin identity: required adaptation

Current production code checks trusted `oai-authenticated-user-id` and `oai-authenticated-user-email` headers, supplied by the Sites platform, and uses `/signin-with-chatgpt` and `/signout-with-chatgpt` platform routes. Those routes and trust guarantees do not automatically exist on another host.

**Never trust visitor-supplied identity headers on a standalone public Worker.** Before external publication, replace the identity lookup with a server-verified session or a verified identity assertion at a trusted access boundary. Strip incoming identity headers at the boundary; validate tokens/signatures, issuer, audience and expiry before authorizing an admin. Configure only the approved admin account(s). Do not create a browser-only admin switch or put passwords/tokens in GitHub or localStorage.

Keep server-side authorization on:
- master import and restore;
- historical import and restore;
- target edits;
- admin pages.

Preserve same-origin update checks and dataset revision concurrency controls. Anonymous readers must remain unable to mutate data. Test both anonymous and signed-in non-admin requests, not just hidden buttons.

The owner email currently configured in the source is the existing dashboard-owner account. Changing the visible email string alone does not implement external authentication.

## Transfer runtime data separately

Safest route for the current master: configure and verify the new admin login, then upload the authoritative current Excel master through **Update data**. Review the worksheet, PRM coverage and totals before saving.

Alternatively, an authorized storage migration must copy the current pointer and all referenced data objects, not just a filename:
- `dataset/current.json` plus its referenced current/previous dataset objects;
- `settings/targets-fy2026-27.json`, including saved target edits;
- `comparison/fy2025-26/current.json` and referenced objects if those runtime uploads are needed.

Historical approved CO WISE aggregates in `web/approved-*.js` are already included in the source. They are distinct from historical uploaded master objects.

The private source repository's former seed was an older FY 2025–26 snapshot. It is not the latest uploaded FY 2026–27 master. This ZIP intentionally replaces it with one demo row. Do not use that demo row to reconcile official totals.

The legacy Area Division backfill was tied to one specific uploaded master hash. It is not included as live data in this export. Re-upload an authoritative master containing Area Division, or privately migrate the exact matching original lookup when needed; never guess missing division assignments.

Do not commit master Excel files, raw consumer records, storage credentials or runtime backups to GitHub. Use the private repository for code and the hosting storage for master data. The existing `.gitignore` is a convenience, not a substitute for reviewing uploads.

## Keep the field experience

Field users have view/download access. Squad-wise and Non-Consumer Reports navigation tabs are admin-only; these are UI/report-route restrictions, not redaction of data that is otherwise downloadable in permitted reports. Admin uploads and targets remain protected server-side. After a successful upload, opening or refreshing the same new-host URL reads the new dataset revision.

Your current `chatgpt.site` hostname belongs to its current host. A new independent host normally has a new URL. A domain you control can provide a stable long-term viewing address. Keep the existing dashboard running until the replacement is verified.

## Acceptance checks before switching

1. Verify admin sign-in, field read access and forbidden write attempts.
2. Upload a verified master; compare checked, detected and actual assessment totals.
3. Reconcile all 12 circle statements, targets, PRM and year comparisons.
4. Check Custom/Area report scope, joint SR handling, repeat consumers and Excel/PDF downloads.
5. Check mobile display and both hidden field tabs.
6. Verify storage persistence after redeployment and same-link updates after a subsequent upload.
7. Share the replacement link only after the above checks pass.

Do not change report formulas or grouping logic as part of the hosting move.
