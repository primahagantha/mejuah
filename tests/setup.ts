process.env.DATABASE_URL ??= "postgres://postgres:postgres@localhost:5432/boilerplate";
process.env.BETTER_AUTH_SECRET ??= "x".repeat(32);
process.env.APP_URL ??= "http://localhost:4321";
process.env.CORS_ORIGINS ??= "http://localhost:4321";
