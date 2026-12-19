import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { StorageOptions, StorageProvider } from "./types";

class ValidationError extends Error {}

function assertAllowed(key: string, contentType: string, size: number, opts: StorageOptions): void {
  if (!opts.allowedMime.includes(contentType)) {
    throw new ValidationError(`Unsupported content type: ${contentType}`);
  }
  if (opts.maxBytes !== undefined && size > opts.maxBytes) {
    throw new ValidationError("File too large");
  }
  if (!key || key.includes("..")) {
    throw new ValidationError("Invalid key");
  }
}

export function createStorageProvider(opts: StorageOptions): StorageProvider {
  if (opts.mode === "memory") {
    const store = new Map<string, { contentType: string; size: number }>();
    return {
      async presignPut(key, contentType, size) {
        assertAllowed(key, contentType, size, opts);
        store.set(key, { contentType, size });
        return `memory://${key}`;
      },
      async exists(key) {
        return store.has(key);
      },
      async head(key) {
        const entry = store.get(key);
        if (!entry) return null;
        return { contentLength: entry.size, contentType: entry.contentType };
      },
      async delete(key) {
        store.delete(key);
      },
    };
  }

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${opts.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: opts.accessKeyId ?? "",
      secretAccessKey: opts.secretAccessKey ?? "",
    },
  });

  return {
    async presignPut(key, contentType, size) {
      assertAllowed(key, contentType, size, opts);
      const command = new PutObjectCommand({
        Bucket: opts.bucket,
        Key: key,
        ContentType: contentType,
        ContentLength: size,
      });
      return getSignedUrl(client, command, { expiresIn: 300 });
    },
    async head(key) {
      try {
        const out = await client.send(new HeadObjectCommand({ Bucket: opts.bucket, Key: key }));
        return {
          contentLength: out.ContentLength,
          contentType: out.ContentType,
        };
      } catch (error) {
        const name = (error as { name?: string }).name;
        if (name === "NotFound" || name === "NoSuchKey") return null;
        const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata
          ?.httpStatusCode;
        if (status === 404) return null;
        throw error;
      }
    },
    async exists(key) {
      try {
        await client.send(new HeadObjectCommand({ Bucket: opts.bucket, Key: key }));
        return true;
      } catch (error) {
        const name = (error as { name?: string }).name;
        if (name === "NotFound" || name === "NoSuchKey") return false;
        const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata
          ?.httpStatusCode;
        if (status === 404) return false;
        throw error;
      }
    },
    async delete(key) {
      await client.send(new DeleteObjectCommand({ Bucket: opts.bucket, Key: key }));
    },
  };
}
