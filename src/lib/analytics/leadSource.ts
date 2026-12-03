// Campaign tags of a link (Sprint 41). Pure code, used by the browser and
// again by the server, which never trusts the browser.

export interface LeadSource {
  source?: string;
  medium?: string;
  campaign?: string;
}

const MAX_LENGTH = 100;

// Rejects markup, email addresses and control characters.
function cleanTag(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const tag = value.trim();
  const valid =
    tag !== '' &&
    tag.length <= MAX_LENGTH &&
    !/[<>"@]/.test(tag) &&
    [...tag].every((character) => character >= ' ');
  return valid ? tag : undefined;
}

/** Only valid tags, or undefined when none is left. */
export function cleanLeadSource(input: {
  source?: unknown;
  medium?: unknown;
  campaign?: unknown;
}): LeadSource | undefined {
  const source = cleanTag(input.source);
  const medium = cleanTag(input.medium);
  const campaign = cleanTag(input.campaign);
  if (!source && !medium && !campaign) return undefined;
  return {
    ...(source ? { source } : {}),
    ...(medium ? { medium } : {}),
    ...(campaign ? { campaign } : {}),
  };
}

/** Reads utm_source, utm_medium and utm_campaign; ignores everything else. */
export function readCampaignTags(params: URLSearchParams): LeadSource | undefined {
  return cleanLeadSource({
    source: params.get('utm_source'),
    medium: params.get('utm_medium'),
    campaign: params.get('utm_campaign'),
  });
}
