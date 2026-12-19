# Storage

File uploads use presigned PUT URLs. The browser uploads bytes directly to R2; the API only mints the URL and tracks the record. All endpoints require auth.

## Flow

1. `POST /api/storage/presign` with `{ filename, mime, size }` (Zod-validated; `size` capped at `UPLOAD_MAX_BYTES`). The server sanitizes the filename, builds `users/<userId>/<uuid>-<safe>`, mints a 5-minute presigned PUT, inserts a `files` row with status `pending`, and returns `{ uploadUrl, fileId, key }`.
2. The client PUTs the bytes to `uploadUrl` with the declared `Content-Type`.
3. `POST /api/storage/confirm` with `{ id }` flips the row to `uploaded` (scoped to the owning user; unknown ids return `404 NOT_FOUND`).

## Providers

`createStorageProvider` in `src/server/platform/storage.ts` has two modes, chosen in `src/server/routes/storage.ts`:

- `s3` when `R2_ACCOUNT_ID` is set: `S3Client` against `https://<account>.r2.cloudflarestorage.com` with `PutObjectCommand` presigned for 300 s. Deletes go through `DeleteObjectCommand`.
- `memory` otherwise: an in-process map returning `memory://<key>` URLs. Local-dev friendly; nothing persists.

Both modes enforce the same guards: MIME must be in `UPLOAD_ALLOWED_MIME`, size within `UPLOAD_MAX_BYTES`, and keys must be non-empty without `..` segments.

## Configuration

| Env                                         | Purpose                                                                         |
| ------------------------------------------- | ------------------------------------------------------------------------------- |
| `R2_ACCOUNT_ID`                             | Selects `s3` mode when set; account in the endpoint                             |
| `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | R2 API credentials                                                              |
| `R2_BUCKET`                                 | Target bucket                                                                   |
| `R2_PUBLIC_URL`                             | Public base URL for reading (wired into options)                                |
| `UPLOAD_MAX_BYTES`                          | Cap, default `10485760` (10 MiB)                                                |
| `UPLOAD_ALLOWED_MIME`                       | Comma list, default `image/png,image/jpeg,image/webp,image/gif,application/pdf` |

On Cloudflare Workers the `R2_BUCKET` binding in `cloudflare.config.ts` (`bucket_name: mejuah-uploads`) is the production counterpart — see [deployment-cloudflare](deployment-cloudflare.md).

## The `files` Table

`userId`, unique `key`, `mime`, `size`, `status` (`pending` → `uploaded`), plus timestamps. `key` has a unique index (`files_key_unique`).
