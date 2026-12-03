> **Manual delivery override:** Follow docs/MANUAL_WORKFLOW.md (relative to repository root). Claude provides code and commands in chat only; the user applies files, runs checks and approves each sprint.

# Running the website safely

Error alerts, backups, restore and measurements (Sprint 43). Run the commands in PowerShell in the project folder `E:\Portfolio-Project\ajix-company-web`, unless stated otherwise.

## Routine

| When | What |
|---|---|
| Every week | `npm run backup:data`, then copy the folder to the USB drive |
| Every month | `npm run backup:check` and an export of the website content |
| Every 3 months, and before launch | A complete restore test |
| After changing Resend or the inbox | `npm run alerts:test` |

## Error alerts

The live website emails `CONTACT_TO_EMAIL` when something fails. Each email says what happened, what visitors notice and what to do. The same problem is reported at most once per hour, with at most 10 alerts per hour from one server. Alerts never contain names, addresses, messages or visitor details.

- Alerts use the same Resend settings as the other emails. Until ajixtech.com is verified in Resend, they reach only the email address of the Resend account.
- `ALERT_EMAILS=disabled` in `.env.local` turns them off. They are always off in `npm run dev`.
- To test: start the website (`npm run build`, then `npm start`) and run `npm run alerts:test` in a second window. `200 {"ok":true,"result":"sent"}` means that Resend accepted the email; then check the inbox.

Alerts cannot report that the whole website is offline, that Resend itself is down, or errors that happen only in a visitor's browser. Set up an uptime check after launch (docs/LAUNCH.md, part 8).

## Backups of enquiries, applications and resumes

### Set up once

1. Create a long password:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(24).toString('hex'))"
   ```

2. Save it in your password manager **first**. Without it, no backup can ever be opened. Never send it in a chat or an email.
3. Add these lines to `.env.local`, with your own password and a folder outside the project:

   ```
   BACKUP_FOLDER=E:/AjiX-Backups
   BACKUP_PASSWORD=
   ```

### Make a backup

```powershell
npm run backup:data
```

The command reads Supabase, writes one encrypted file, opens it again to check it, and deletes backups older than 30 days from that folder. It shows only totals, never personal data.

Copy the folder to a USB drive. Replace `F:` with your drive letter:

```powershell
robocopy E:\AjiX-Backups F:\AjiX-Backups /MIR
```

**Warning:** `/MIR` makes the second folder identical to the first, so it deletes everything else in that folder. Use a folder that contains only these backups. This also removes old backups from the USB drive, which the 30-day rule needs.

### What is included

Included: enquiries, job applications and resumes that are not past their deletion date. Not included: the list of sent and waiting emails (copies of the same data), abuse-limit counters, the local `.data` folder and website content.

### Deletion requests

If someone asks you to delete their data, delete it in Supabase. It then disappears from the backups within 30 days. After restoring an older backup, delete that person's data again.

## Check a backup

```powershell
npm run backup:check
```

This opens the newest file completely and shows its totals. "Wrong BACKUP_PASSWORD, or the backup file is damaged" means that this file cannot be used: try an older one.

To use a certain file, run this first in the same window:

```powershell
$env:BACKUP_FILE = "E:\AjiX-Backups\ajix-data-2026-12-03T10-00-00Z.backup"
```

## Restore test

A backup is proven only when it was restored. Use a separate, empty Supabase project, never the live one. Before launch, do this with test enquiries and a test application only.

1. Create a second free Supabase project, for example `ajix-restore-test`, in the same region as the first.
2. In its SQL Editor, run the files in `supabase/migrations/` in the order of their names.
3. Add the values of the **test** project to `.env.local`:

   ```
   RESTORE_SUPABASE_URL=
   RESTORE_SUPABASE_SECRET_KEY=
   ```

4. See what would be restored. This changes nothing:

   ```powershell
   npm run backup:restore:check
   ```

5. Restore:

   ```powershell
   npm run backup:restore
   ```

6. Compare the number of rows in `leads` and `applications` with the totals, and open one resume in Storage, bucket `resumes`.
7. Run step 5 again. It must show 0 restored, because everything is already there.
8. Write the date and the result in the table below. Then delete the test project, because it contains personal data, and empty the two `RESTORE_` lines.

A real restore works the same way: the `RESTORE_` values are then those of the project that replaces the damaged one. A restore only adds missing records and never sends emails.

| Date | Backup file | Restored | Resume opened | Result |
|---|---|---|---|---|
| | | | | |

## Backups of the website content (Sanity)

Content is separate from personal data. Sanity's own tool exports all documents, drafts and images. Run these commands in `E:\Portfolio-Project\ajix-company-web\studio`:

```powershell
npx sanity login
```

```powershell
npx sanity datasets export production E:\AjiX-Backups\content-2026-12-03.tar.gz
```

Use the current date in the file name. The backup command above never deletes these files.

To test the restore, import the file into a separate dataset:

```powershell
npx sanity datasets create restore-test --visibility public
```

```powershell
npx sanity datasets import E:\AjiX-Backups\content-2026-12-03.tar.gz --dataset restore-test
```

Compare the number of documents, then delete the test dataset. Check that you type `restore-test` and not `production`:

```powershell
npx sanity datasets delete restore-test
```

## Security headers

`src/config/securityHeaders.ts` lists the websites that the pages may load code, images and frames from. Google Analytics, Clarity and Meta are allowed only when their ID is set at build time. A new external service must be added there, otherwise the browser blocks it and shows "Content Security Policy" in its console.

Known limit: inline scripts are allowed, because the static pages need them. The rule against unknown websites still applies. The https-only header is sent only when `NEXT_PUBLIC_SITE_URL` starts with `https://`.

## Package check

```powershell
npm audit --omit=dev
```

This covers the packages that run on the live website. Review each result and upgrade on purpose. Never run `npm audit fix --force`.

## Speed measurements

Measure the production build, not `npm run dev`:

1. Run `npm run build`, then `npm start`.
2. Open the page in a Chrome Incognito window. Press F12 and open the Lighthouse tab.
3. Choose Navigation, all categories, first Mobile, then Desktop. Run each page three times and write down the middle result.

Targets: performance 95 or more, the other categories 100. LCP at most 2.5 s, CLS at most 0.1. INP at most 200 ms can be measured only with real visitors after launch. These are targets, not guarantees, and the live server will give different results. SEO stays below 100 until launch because the pages are still hidden from search engines.

| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---|---|---|---|---|---|---|
| /en | Mobile | | | | | | |
| /en | Desktop | | | | | | |
| /ar | Mobile | | | | | | |
| /ar | Desktop | | | | | | |
| /en/products/crm | Mobile | | | | | | |
| /en/work/apex-driveos | Mobile | | | | | | |
| /en/contact | Mobile | | | | | | |