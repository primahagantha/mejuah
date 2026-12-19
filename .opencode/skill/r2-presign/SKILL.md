---

name: r2-presign
description: R2 uploads via short-lived presigned PUT URLs. Use for any file upload work.
---

# R2 Presign

- Flow: client asks `src/server/routes/storage.ts` → `createStorageProvider` in `src/server/platform/storage.ts` returns a 5-minute presigned `PutObjectCommand` URL → client PUTs bytes directly → R2. See `src/islands/Uploader.tsx` for the client side.
- Guardrails in `assertAllowed`: key must be non-empty with no `..`, content type in `UPLOAD_ALLOWED_MIME`, size under `UPLOAD_MAX_BYTES` (see `src/server/core/env.ts`). Rejections are `VALIDATION_ERROR` 400s.
- `mode: "memory"` (`memory://<key>`) is dev/test only; real targets use the S3 client against `https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com` with `R2_ACCESS_KEY_ID`/`R2_SECRET_ACCESS_KEY`/`R2_BUCKET`. Public reads via `R2_PUBLIC_URL`.
- Never proxy file bytes through Hono; never accept keys or MIME from the client unchecked.
