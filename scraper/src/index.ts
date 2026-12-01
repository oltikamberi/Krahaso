import cron from "node-cron";
import { config } from "./config.js";
import { enqueueAllAdapters, startWorker } from "./queue.js";

/**
 * Scheduled mode: a BullMQ worker processes scrape jobs, and a cron schedule
 * enqueues a job per adapter (default: daily at 12:00 Kosovo time).
 */
startWorker();
console.log("Scrape worker started");

cron.schedule(
  config.scrapeCron,
  () => {
    void enqueueAllAdapters();
  },
  { timezone: config.scrapeTimezone },
);
console.log(
  `Cron schedule active: ${config.scrapeCron} (${config.scrapeTimezone})`,
);

// Also run once at startup so a fresh deployment gets data immediately.
void enqueueAllAdapters();
