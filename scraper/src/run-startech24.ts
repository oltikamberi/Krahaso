import { startech24Adapter } from "./adapters/startech24.js";
import { pool } from "./db.js";
import { runAdapter } from "./scrape.js";

await runAdapter(startech24Adapter);
await pool.end();
