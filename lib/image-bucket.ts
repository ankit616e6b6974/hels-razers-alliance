import { Bucket } from "@upstash/blob";

let bucket: Bucket | undefined;

export function getImageBucket() {
  if (!process.env.UPSTASH_BLOB_TOKEN) return undefined;
  return bucket ??= Bucket.fromEnv();
}

export function imagePath(id: string) {
  return `hels-razers/media/${id}`;
}
