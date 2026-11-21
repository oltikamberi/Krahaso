import { folejaAdapter } from "./adapters/foleja.js";
import { pool } from "./db.js";
import { runAdapter } from "./scrape.js";

await runAdapter(folejaAdapter);
await pool.end();
