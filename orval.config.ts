import { defineConfig } from 'orval';

/**
 * Orval generates a typed API client from the backend's OpenAPI spec
 * (same setup as the web app).
 *
 *   pnpm api:gen     generate from the committed openapi/openapi.json
 *   pnpm api:sync    pull the backend spec first, then generate
 *
 * Source of truth: openapi/openapi.json, a committed copy of the backend's
 * openapi-schema.json. Never point this at a live server: generation must be
 * deterministic so CI (`pnpm api:check`) can verify the committed client.
 *
 * Output:
 *   src/api/generated/<tag>/<tag>.ts   one file per OpenAPI tag
 *   src/api/generated/models/*.ts      DTOs / response shapes
 *
 * Every generated function goes through src/api/orval-mutator.ts, so the
 * base URL, auth header, mock mode and error normalization stay in one place.
 */
export default defineConfig({
  api: {
    input: {
      target: './openapi/openapi.json',
    },
    output: {
      mode: 'tags-split',
      target: './src/api/generated/index.ts',
      schemas: './src/api/generated/models',
      client: 'fetch',
      httpClient: 'fetch',
      clean: true, // wipe stale files before each gen so renames don't leave orphans
      override: {
        mutator: {
          path: './src/api/orval-mutator.ts',
          name: 'customInstance',
        },
      },
    },
  },
});
