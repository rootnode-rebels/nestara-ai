import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DB_PATH = path.resolve(process.cwd(), "nestara.db");

function sanitizeParams(params: unknown[]): any[] {
  return params.map((p) => (p === undefined ? null : p));
}

export function createNodeDatabase(dbPath: string = DB_PATH) {
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec("PRAGMA foreign_keys = ON;");

  const makeStmt = (sql: string, bound: unknown[] = []) => {
    const stmt = sqlite.prepare(sql);
    const args = sanitizeParams(bound);
    return {
      bind(...params: unknown[]) {
        return makeStmt(sql, params);
      },
      async all<T = Record<string, unknown>>() {
        const results = stmt.all(...args) as T[];
        return { results, success: true, meta: {} };
      },
      async first<T = Record<string, unknown>>(colName?: string) {
        const row = stmt.get(...args) as Record<string, unknown> | undefined;
        if (!row) return null;
        if (colName) return (row[colName] as T) ?? null;
        return row as T;
      },
      async run() {
        const info = stmt.run(...args);
        return {
          success: true,
          meta: {
            last_row_id: Number(info.lastInsertRowid),
            changes: Number(info.changes),
          },
        };
      },
      async raw<T = unknown[]>() {
        const rows = stmt.all(...args) as Record<string, unknown>[];
        return rows.map((r) => Object.values(r)) as T[];
      },
    };
  };

  return {
    sqlite,
    prepare(sql: string) {
      return makeStmt(sql);
    },
    async exec(sql: string) {
      sqlite.exec(sql);
      return { count: 1, duration: 0 };
    },
    async batch(statements: Array<{ run: () => Promise<any> }>) {
      const out = [];
      for (const s of statements) out.push(await s.run());
      return out;
    },
    ensureSchema(schemaPath: string = path.resolve(process.cwd(), "src/server/schema.sql")) {
      const hasUsers = sqlite
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
        .get();
      if (!hasUsers) {
        const sql = fs.readFileSync(schemaPath, "utf8");
        sqlite.exec(sql);
      }
    },
    applySchema(schemaPath: string = path.resolve(process.cwd(), "src/server/schema.sql")) {
      const sql = fs.readFileSync(schemaPath, "utf8");
      sqlite.exec(sql);
    },
  };
}
