export interface StorageProvider {
  presignPut(key: string, contentType: string, size: number): Promise<string>;
  exists(key: string): Promise<boolean>;
  delete(key: string): Promise<void>;
}

export interface StorageOptions {
  mode: "memory" | "s3";
  allowedMime: string[];
  maxBytes?: number;
  accountId?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  bucket?: string;
  publicUrl?: string;
}
