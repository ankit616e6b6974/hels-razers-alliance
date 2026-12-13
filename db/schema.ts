import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const board = sqliteTable("alliance_board", {
  id: integer("id").primaryKey(), revision: integer("revision").notNull(), data: text("data").notNull()
});
export const sessions=sqliteTable("admin_sessions",{token:text("token").primaryKey(),expires:integer("expires").notNull()});
export const attempts=sqliteTable("login_attempts",{ip:text("ip").primaryKey(),count:integer("count").notNull(),until:integer("until").notNull()});

export const weeks=sqliteTable("vs_weeks",{
 start:text("week_start").primaryKey(),revision:integer("revision").notNull(),scores:text("scores").notNull()
});
export const integrationKeys=sqliteTable("integration_keys",{
 id:integer("id").primaryKey(),digest:text("digest").notNull()
});
