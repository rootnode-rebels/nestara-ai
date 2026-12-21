import { createNodeDatabase } from "./node-db.ts";

const db = createNodeDatabase();
db.applySchema();
console.log("Applied src/server/schema.sql to nestara.db (Node SQLite).");
