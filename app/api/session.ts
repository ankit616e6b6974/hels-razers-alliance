import { eq } from "drizzle-orm";
import { getDb } from "../../db";
import { sessions } from "../../db/schema";

export function token(request:Request){return request.headers.get("cookie")?.match(/(?:^|;\s*)hr-session=([a-f0-9]{64})(?:;|$)/)?.[1]}
export async function hash(s:string){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("")}
export async function authorized(request:Request){const t=token(request);if(!t)return false;const row=await getDb().select().from(sessions).where(eq(sessions.token,await hash(t))).get();return !!row && row.expires>Date.now()}

export function isLocalOrigin(request: Request) {
  const host = request.headers.get("host");
  return !!host && /^(?:127\.0\.0\.1|localhost)(?::[0-9]+)?$/.test(host)
    && request.headers.get("origin") === `http://${host}`;
}
