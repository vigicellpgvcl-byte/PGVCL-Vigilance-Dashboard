# PGVCL Vigilance Dashboard — View and Download

Source export for a PRIVATE GitHub repository. This is a source handover, not a completed external-host migration. Your current live dashboard is unchanged.

## Upload to GitHub

1. Extract the ZIP on your computer.
2. Create a **private** GitHub repository, for example `pgvcl-vigilance-dashboard`.
3. Open **Add file → Upload files** and upload the contents of this extracted folder. Upload files and folders, not the ZIP itself. Preserve the folder structure and `.gitignore`.
4. Commit the files. This stores the source code; it does not publish a working dashboard.

For a developer using Git, run these inside the extracted folder (replace the repository URL):

```sh
git init
git add .
git commit -m "Add PGVCL Vigilance Dashboard source"
git branch -M main
git remote add origin https://github.com/YOUR_ACCOUNT/pgvcl-vigilance-dashboard.git
git push -u origin main
```

## Package contents

- `web/`: pages, charts, reports, filters, logos and Excel/PDF download code.
- `worker/handler.js`: persistent master upload, restore, targets and access endpoints.
- `scripts/`: build and local preview tools.
- `tests/`: report, persistence and access checks.
- `.openai/hosting.json`: original Sites configuration format, with the live project ID replaced by a placeholder.
- `MIGRATION.md`: hosting, admin sign-in and data transfer requirements.
- `EXPORT_MANIFEST.json`: provenance and excluded data.

## Data included / excluded

**No live consumer-level master data is included.** `web/records.json.gz` contains ONE synthetic demo row. It is not an official report or a backup of your current uploaded master. The old division backfill file is replaced with an empty demo lookup.

Approved FY 2025–26 aggregate comparison statements, circle names and default annual targets remain in the source because they form part of the existing reporting application. Saved target edits and the live FY 2026–27 uploaded master are external runtime data and must be migrated separately.

The code retains the current report logic, including repeated consumers, combined SR cases and dedicated Custom/Area report scope. The optional demo generator does not modify that logic.

## Local developer check

Use a maintained Node.js version providing built-in `fetch`, `FormData`, `Blob`, `crypto`, CompressionStream and DecompressionStream (Node.js 22 or newer is suitable for this package).

```sh
npm test
npm run build
npm run dev
```

Open the address printed by the preview server. Production source has no npm package dependencies; the existing SheetJS browser library and its license are included. Do not open `index.html` directly: the dashboard requires its data API.

The preview server runs on `0.0.0.0` for development and injects a local preview identity. It is not a production authentication server. Do not expose the development server publicly.

## Before external publication

Read **MIGRATION.md**. The current admin implementation depends on trusted Sites identity headers and Sites sign-in routes. It must not be deployed unchanged to an arbitrary public Worker. GitHub Pages alone cannot support the persistent upload and admin requirements.

GitHub is for source control. Hosting and shared storage must be configured separately. No production deployment workflow is enabled in this archive.
