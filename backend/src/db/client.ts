import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import DatabaseConstructor from "better-sqlite3";
import { env } from "../env.js";
import { schema } from "./schema.js";

mkdirSync(dirname(env.databaseUrl), { recursive: true });

export const db = new DatabaseConstructor(env.databaseUrl);
db.pragma("journal_mode = WAL");
db.exec(schema);
