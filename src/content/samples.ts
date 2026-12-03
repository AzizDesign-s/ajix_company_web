import { sampleJobs } from './careersPlaceholders';
import { sampleInsights } from './insightsPlaceholders';
import { placeholderDownloads } from './productMedia';

const SAMPLE_IDS = new Set([...sampleJobs, ...sampleInsights, ...placeholderDownloads]);

/** Content that must never appear on the live site (src/config/deployment.ts). */
export function isSampleId(id: string): boolean {
  return SAMPLE_IDS.has(id) || id.startsWith('campaign-sample');
}
