export interface WorkTeaser {
  slug: string;
  title: string;
  summary: string;
}

// Featured case studies on the homepage. Add an entry ONLY for a case study
// whose client approved publication and whose outcomes are verified. While
// this list is empty the homepage "Our Work" section does not render.
// Replaced by CMS data in Sprints 26 and 37.
export const featuredWork: readonly WorkTeaser[] = [];
