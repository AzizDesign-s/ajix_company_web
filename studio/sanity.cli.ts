import { defineCliConfig } from 'sanity/cli';

// Project id and dataset are public identifiers (same values as
// sanity.config.ts). studioHost is the <name>.sanity.studio address.
export default defineCliConfig({
  api: {
    projectId: 'd1n7i33u',
    dataset: 'production',
  },
  studioHost: 'ajix-company-web',
  autoUpdates: true,
});