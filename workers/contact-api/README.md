# Veneth Studio Contact API Worker

Cloudflare Worker + D1 backend for the contact form on `veneth-studio.pages.dev`.

The Pages project lives in the `Veneth-studio` Cloudflare account, while this Worker and its
`veneth-studio-contacts` D1 database live in the `Own Jarvis System` account. The Pages Function
at `functions/api/contact.ts` proxies `POST /api/contact` to this Worker so the frontend keeps
using the same `/api/contact` endpoint.

## Files

- `src/index.ts` - Worker that validates and inserts contact submissions.
- `schema.sql` - D1 `contacts` table and indexes.
- `wrangler.jsonc` - Worker config with the `DB` D1 binding.

## Deploying

Run from the repository root with a Wrangler login that can access the `Own Jarvis System` account:

```sh
export CLOUDFLARE_ACCOUNT_ID=b7209aa82f16ac4d79862c169de821ef
npx wrangler deploy --config workers/contact-api/wrangler.jsonc
```

Apply schema changes remotely:

```sh
npx wrangler d1 execute veneth-studio-contacts \
  --remote --file workers/contact-api/schema.sql \
  --config workers/contact-api/wrangler.jsonc
```
