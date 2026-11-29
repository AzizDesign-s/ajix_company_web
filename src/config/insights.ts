export interface InsightTeaser {
  slug: string;
  title: string;
  excerpt: string;
}

// Featured insights on the homepage. Add entries ONLY for published,
// reviewed articles. While empty, the homepage Insights teaser does not
// render. Replaced by CMS data in Sprints 31 and 37.
export const featuredInsights: readonly InsightTeaser[] = [];
