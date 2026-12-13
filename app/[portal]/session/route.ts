import { matchesPortal } from "../../portal-path";
import { hash, isLocalOrigin, token } from "../../api/session";
import { eq, sql } from "drizzle-orm";
import { getDb } from "../../../db";
import { attempts, sessions } from "../../../db/schema";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ portal: string }> };

export async function POST(request: Request, { params }: Context) {
  if (!matchesPortal((await params).portal))
    return new Response(null, { status: 404 });
  if (!isLocalOrigin(request)) return new Response(null, { status: 403 });
  const creds = (await request.json().catch(() => null)) as {
    username?: unknown;
    password?: unknown;
  } | null;
  const ip = "local",
    now = Date.now(),
    db = getDb();
  const [attempt] = await db
    .insert(attempts)
    .values({ ip, count: 1, until: now + 600000 })
    .onConflictDoUpdate({
      target: attempts.ip,
      set: {
        count: sql`CASE WHEN ${attempts.until} <= ${now} THEN 1 ELSE ${attempts.count}+1 END`,
        until: sql`CASE WHEN ${attempts.until} <= ${now} THEN ${now + 600000} ELSE ${attempts.until} END`,
      },
    })
    .returning();
  if (attempt.count > 12) return new Response(null, { status: 429 });
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin";
  if (creds?.username !== username || creds.password !== password)
    return new Response(null, { status: 401 });
  const t =
    crypto.randomUUID().replaceAll("-", "") +
    crypto.randomUUID().replaceAll("-", "");
  await db
    .insert(sessions)
    .values({ token: await hash(t), expires: now + 8 * 3600000 });
  await db.delete(attempts).where(eq(attempts.ip, ip));
  return new Response(null, {
    status: 204,
    headers: {
      "set-cookie":
        "hr-session=" +
        t +
        "; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800",
    },
  });
}

export async function DELETE(request: Request, { params }: Context) {
  if (!matchesPortal((await params).portal))
    return new Response(null, { status: 404 });
  if (!isLocalOrigin(request)) return new Response(null, { status: 403 });
  const t = token(request);
  if (t)
    await getDb()
      .delete(sessions)
      .where(eq(sessions.token, await hash(t)));
  return new Response(null, {
    status: 204,
    headers: {
      "set-cookie": "hr-session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0",
    },
  });
}
