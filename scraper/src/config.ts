export const config = {
  databaseUrl:
    process.env.DATABASE_URL ??
    "postgres://krahaso:krahaso@localhost:5433/krahaso",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  // Noon every day. Europe/Belgrade matches Kosovo time, including summer time.
  scrapeCron: process.env.SCRAPE_CRON ?? "0 12 * * *",
  scrapeTimezone: process.env.SCRAPE_TIMEZONE ?? "Europe/Belgrade",
};
