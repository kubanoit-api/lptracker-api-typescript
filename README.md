# @kubanoit-api/lptracker

TypeScript client for the LPTracker CRM API (`direct.lptracker.ru`, API 1.0) for Bun and Node 18+.

## Install

```bash
bun add @kubanoit-api/lptracker
```

## Quick start

```ts
import { LpTrackerClient } from "@kubanoit-api/lptracker";

const client = new LpTrackerClient({ login: "user@example.com", password: "secret", service: "My bot" });

const projects = await client.projects.list();
const contact = await client.contacts.create({ project_id: projects[0].id, details: [{ type: "email", data: "a@b.c" }] });
const lead = await client.leads.create({ contact_id: contact.id });
await client.leads.addComment(lead.id, "hello");
```

Login happens on the first request. With an existing token:

```ts
const client = new LpTrackerClient({ token: process.env.LPTRACKER_TOKEN! });
```

Endpoints without a typed wrapper go through `requestRaw` / `request`:

```ts
const value = await client.requestRaw("GET", "/lead/123/list", { query: "offset=0&limit=5" });
```

## Errors

Every failure is a subclass of `LpTrackerError`: `ApiError` (`code`, `message`, `kind()`), `DecodeError` (`detail`, `body`), `TransportError` (`cause`).

## Options

```ts
new LpTrackerClient(credentials, { baseUrl, timeoutMs, fetch });
```

## Development

```bash
bun install
bun run check
```

## License

MIT
