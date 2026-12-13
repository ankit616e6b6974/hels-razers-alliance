import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import * as schema from "./schema";

const dataDirectory = join(process.cwd(), ".local-data");
const state = globalThis as typeof globalThis & { helsRazersSqlite?: DatabaseSync };

function openDatabase() {
  mkdirSync(dataDirectory, { recursive: true });
  const sqlite = new DatabaseSync(join(dataDirectory, "hels-razers.sqlite"));
  try {
    sqlite.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; BEGIN IMMEDIATE");
    const version = Number(sqlite.prepare("PRAGMA user_version").get()?.user_version);
    const migrations = readMigrationFiles({ migrationsFolder: join(process.cwd(), "drizzle") });
    if (version > migrations.length) throw new Error("The database requires a newer app version.");
    for (const migration of migrations.slice(version)) {
      for (const statement of migration.sql) sqlite.exec(statement);
    }
    sqlite.exec(`PRAGMA user_version = ${migrations.length}; COMMIT`);
    return sqlite;
  } catch (error) {
    sqlite.close();
    throw error;
  }
}

export function getSqlite() {
  return (state.helsRazersSqlite ??= openDatabase());
}

const db = drizzle(async (query, params, method) => {
  const statement = getSqlite().prepare(query);
  const bindings = params as SQLInputValue[];
  if (method === "run") {
    statement.run(...bindings);
    return { rows: [] };
  }
  statement.setReturnArrays(true);
  if (method === "get") return { rows: statement.get(...bindings) as unknown as SQLInputValue[] };
  return { rows: statement.all(...bindings) };
}, { schema });

export function getDb() {
  return db;
}
