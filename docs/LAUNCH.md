> **Manual delivery override:** Follow docs/MANUAL_WORKFLOW.md (relative to repository root). Claude provides code and commands in chat only; the user applies files, runs checks and approves each sprint.

# Launch guide (ajixtech.com)

Decisions (Sprint 44): prepare now, launch later; Vercel, free plan for now; the portfolio leaves ajixtech.com at launch; samples are hidden on every online version.

Nothing here happens automatically. The launch needs the owner's written approval at the end of part 1.

**Vercel plan:** the free plan is for personal, non-commercial use. Keep the hidden test short and switch to Vercel Pro or another host before launch.

## 1. Before launch

### Company and content
- [ ] Company registered; legal name, licence and address added to the legal pages
- [ ] Lawyer has reviewed both legal pages in both languages; review and effective dates are in Sanity
- [ ] Privacy policy names the hosting company and the Supabase region, and describes analytics and the 30-day backups
- [ ] Fluent Arabic review finished and each item approved in Sanity
- [ ] `npm run content:check` shows 0 blockers
- [ ] Booking link and WhatsApp number are company-owned, or left empty on purpose

### Accounts
- [ ] Hosting plan that allows business use
- [ ] ajixtech.com verified in Resend; sender address uses ajixtech.com
- [ ] Real Cloudflare Turnstile keys for ajixtech.com
- [ ] Supabase contains no test enquiries, applications or resumes, or a new production project is used with all SQL files run
- [ ] Two-step sign-in is on for every account

### Quality
- [ ] All automated tests pass
- [ ] `npm audit --omit=dev` reviewed
- [ ] Manual accessibility checks done (docs/ACCESSIBILITY_CHECKS.md)
- [ ] Lighthouse results written down, one restore test done, backup made (docs/OPERATIONS.md)
- [ ] `npm run launch:preview` with `npm run launch:check` shows 0 problems

**Launch approval** (owner, date):

## 2. Look at the live version on your PC

```powershell
npm run launch:preview
```

Open http://localhost:3000 when it is ready. In a second PowerShell window:

```powershell
npm run launch:check
```

The two legal pages are reported until the lawyer's review date is in Sanity. That is correct. Stop the preview with Ctrl+C. Run `npm run build:test` again before the automated tests.

## 3. Hidden test on Vercel (optional)

The test gets an address such as `https://ajix-company-web.vercel.app`. Search engines are told not to list it, but anybody with the link can open it. ajixtech.com does not change.

1. Commit and push the project to GitHub.
2. In Vercel choose **Add New → Project** and import `ajix_company_web`. Keep the detected settings. Do not deploy yet.
3. Add the settings from part 4 for **Production** only. Use `false` for SITE_INDEXING and the vercel.app address for NEXT_PUBLIC_SITE_URL.
4. Deploy. If the build stops with "This online version is not configured correctly", correct the settings it names and redeploy.
5. If the real address differs from NEXT_PUBLIC_SITE_URL, correct the setting and redeploy.
6. In **Settings → Functions**, choose the region closest to your Supabase project, then redeploy.
7. Check it from your PC, with your own address:

   ```powershell
   $env:CHECK_URL = "https://ajix-company-web.vercel.app"
   ```

   ```powershell
   npm run launch:check
   ```

   ```powershell
   Remove-Item Env:CHECK_URL
   ```

8. Send one test enquiry and check Supabase and the email.
9. In **Settings → Cron Jobs**, run the job once. The log must show status 200.
10. Delete the test enquiry.

Other branches have no settings, so their builds stop. Work on `main` only.

## 4. Settings in Vercel

Enter values only in Vercel, never in a chat or a file that is committed. Create each secret separately:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

| Name | Hidden test | Launch |
|---|---|---|
| NEXT_PUBLIC_SITE_URL | the vercel.app address | https://ajixtech.com |
| SITE_INDEXING | false | true |
| CONTENT_SOURCE | sanity | sanity |
| NEXT_PUBLIC_SANITY_PROJECT_ID | from .env.local | same |
| NEXT_PUBLIC_SANITY_DATASET | production | production |
| SANITY_REVALIDATE_SECRET | new secret | same |
| DATA_STORE_DRIVER | supabase | supabase |
| SUPABASE_URL, SUPABASE_SECRET_KEY | current project | production project |
| SUPABASE_RESUME_BUCKET | resumes | resumes |
| EMAIL_DRIVER | resend | resend |
| RESEND_API_KEY | your key | key for the live site only |
| CONTACT_FROM_EMAIL | Resend test sender | address at ajixtech.com |
| CONTACT_TO_EMAIL | address of the Resend account | hello@ajixtech.com |
| OUTBOX_RETRY_SECRET | new secret | same |
| CRON_SECRET | new secret, different from the others | same |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY | Cloudflare test keys | real keys |
| NEXT_PUBLIC_BOOKING_URL | optional | optional |
| NEXT_PUBLIC_WHATSAPP_NUMBER | empty | optional |
| NEXT_PUBLIC_GA_MEASUREMENT_ID, NEXT_PUBLIC_CLARITY_PROJECT_ID, NEXT_PUBLIC_META_PIXEL_ID | empty | company IDs, optional |

Never set online: every `BACKUP_` and `RESTORE_` value, SANITY_IMPORT_TOKEN, SHOW_ARABIC_DRAFTS. A changed setting works only after a new deployment.

## 5. The day before launch

1. Make a backup and export the website content (docs/OPERATIONS.md).
2. Write down how ajixtech.com works today:

   | What | Value |
   |---|---|
   | Where the domain was bought | |
   | Where its DNS records are managed | |
   | Hosting account and project of the portfolio | |
   | A and CNAME records of ajixtech.com and www | |
   | MX and TXT records (email) | |

3. Take screenshots of all DNS records. **Never delete or change the MX and TXT records**, and do not change the nameservers: hello@ajixtech.com would stop working.
4. If Cloudflare manages the DNS, set the website records to "DNS only". With its proxy on, the form limits cannot tell visitors apart.
5. Compare the old pages in Google Search Console with docs/MIGRATION_PLAN.md. Add missing redirects first.
6. Choose a quiet morning. Do not launch on the day before a weekend.

## 6. Launch day

1. Change the settings in Vercel to the Launch column of part 4.
2. Redeploy and wait until it is ready.
3. In the **new** project, open **Settings → Domains** and add `ajixtech.com`.
   - Portfolio in the same Vercel account: Vercel offers **Move Domain**. Do not remove the domain from the old project first, because that interrupts the site.
   - Portfolio elsewhere: change only the website records (A and CNAME) that Vercel shows.
4. Add `www.ajixtech.com` and let it redirect to `ajixtech.com`.
5. Wait until both show a valid configuration, then check:

   ```powershell
   $env:CHECK_URL = "https://ajixtech.com"
   ```

   ```powershell
   npm run launch:check
   ```

   ```powershell
   Remove-Item Env:CHECK_URL
   ```

6. By hand, on a phone and a computer, in both languages:
   - [ ] Homepage, a service, a product, menu, search, language and theme
   - [ ] One enquiry: saved in Supabase, team email and confirmation received. Then delete it.
   - [ ] Booking page opens the calendar
   - [ ] Cookie banner; analytics only after permission; no "Content Security Policy" errors in the console
   - [ ] An email to and from hello@ajixtech.com still works
   - [ ] Cron job run once with status 200
7. In Sanity, create the webhook to `https://ajixtech.com/api/revalidate` with SANITY_REVALIDATE_SECRET. Publish a small change and check that it appears.
8. Switch off the old portfolio's Sanity webhook.
9. In Search Console, keep the domain property and submit `https://ajixtech.com/sitemap.xml`.
10. Check the homepage, a service and a product in Google's Rich Results Test.

## 7. Going back

Go back if the site does not open, forms do not save, or private data is visible. Correct small text or design mistakes normally.

### A. A new version of the company site is broken
In Vercel, open the project and choose **Instant Rollback** on the production deployment. The free plan can go back one version, Pro further. Settings are not restored, and later pushes do not go live until you promote a deployment again.

### B. The launch itself failed
1. Move `ajixtech.com` and `www.ajixtech.com` back to the portfolio project the same way, or restore the A and CNAME records you wrote down.
2. Set SITE_INDEXING to `false` in the new project, and NEXT_PUBLIC_SITE_URL to its vercel.app address. Redeploy.
3. Open ajixtech.com in a private window and test the email address.
4. Enquiries that arrived stay in Supabase. Answer them.

Known limits: DNS changes can take hours to reach everybody. Browsers remember permanent redirects, so visitors who already opened an old project link may still be sent to `/en/work`. The portfolio must also use https, because browsers remember that rule for a year.

### C. A secret became public
Create a new key at that service, change it in Vercel, redeploy, then delete the old key.

## 8. After launch

- First day: check the site, inbox and error alerts every few hours.
- First week: check Search Console, the cron log, Supabase and the Vercel usage.
- Set up an uptime check for `https://ajixtech.com/en` that emails you. Choose a service whose plan allows business use.
- In **Settings → Environments → Production**, switch off **Auto-assign Custom Production Domains**. A push then creates a hidden version, and the site changes only when you choose **Promote**.
- After 30 days without problems: save what you want to keep, then delete the old portfolio project.