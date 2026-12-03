import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';
import { SINGLETON_TYPES, structure } from './structure';

// AjiX Technologies company Studio (Sprint 37). A NEW project, never the old
// portfolio project. Project id and dataset are public identifiers.
export const PROJECT_ID = 'd1n7i33u';
export const DATASET = 'production';

export default defineConfig({
  name: 'ajix-company-web',
  title: 'AjiX Technologies',
  projectId: PROJECT_ID,
  dataset: DATASET,
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
    // Singletons cannot be created from the "new document" menu.
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },
  document: {
    // Singletons cannot be duplicated or deleted.
    actions: (actions, context) =>
      SINGLETON_TYPES.has(context.schemaType)
        ? actions.filter(
            ({ action }) =>
              action === 'publish' || action === 'discardChanges' || action === 'restore',
          )
        : actions,
  },
});