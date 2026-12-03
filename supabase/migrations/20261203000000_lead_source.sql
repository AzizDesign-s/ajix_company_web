-- AjiX Technologies: campaign source of an enquiry (Sprint 41).
-- Run once in the Supabase SQL editor (SQL Editor > New query > Run).
-- Safe to re-run. Existing enquiries are not changed.
--
-- Filled only when the visitor allowed analytics and arrived from a campaign
-- link: {"source": "...", "medium": "...", "campaign": "..."}.

alter table public.leads add column if not exists source jsonb;

comment on column public.leads.source is
  'Campaign tags, saved only with analytics consent (Sprint 41).';

-- Makes the new column available to the website immediately.
notify pgrst, 'reload schema';